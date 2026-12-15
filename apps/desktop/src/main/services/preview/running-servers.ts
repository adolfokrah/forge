import { realpath } from 'fs/promises'
import { isAbsolute, relative, resolve, win32, join } from 'path'
import { run } from '../../lib/process'
import { IS_WIN } from '../../lib/platform'

// Finds a dev server that is already running from a project's folder (started by the
// person in a terminal, or by the AI's own `npm run dev`), so the preview can show it
// instead of starting a second copy. Read-only: it never starts or stops anything.

export interface Listener {
  pid: number
  port: number
  host: string
}

export interface RunningServer {
  pid: number
  port: number
  /** The address that answered, e.g. http://127.0.0.1:5173/ */
  url: string
}

/** Addresses a server on this computer can be reached at (not other network cards). */
export function isLocalHost(host: string): boolean {
  const h = host.replace(/^\[|\]$/g, '').toLowerCase()
  return (
    h === '*' ||
    h === 'localhost' ||
    h === '::' ||
    h === '::1' ||
    h === '0.0.0.0' ||
    /^127\./.test(h)
  )
}

/** `lsof -nP -iTCP -sTCP:LISTEN -Fpn`: "p<pid>" lines, then "n<host>:<port>" for each socket. */
export function parseLsofListeners(out: string): Listener[] {
  const found: Listener[] = []
  let pid = 0
  for (const line of out.split('\n')) {
    if (line.startsWith('p')) pid = Number(line.slice(1)) || 0
    else if (line.startsWith('n') && pid) {
      const m = line.slice(1).match(/^(.*):(\d+)$/)
      if (m) found.push({ pid, host: m[1], port: Number(m[2]) })
    }
  }
  return found
}

/** `lsof -a -p <pids> -d cwd -Fn`: "p<pid>" then "n<folder>". */
export function parseLsofCwds(out: string): Map<number, string> {
  const cwds = new Map<number, string>()
  let pid = 0
  for (const line of out.split('\n')) {
    if (line.startsWith('p')) pid = Number(line.slice(1)) || 0
    else if (line.startsWith('n') && pid) cwds.set(pid, line.slice(1))
  }
  return cwds
}

/** `netstat -ano -p tcp`: "  TCP    127.0.0.1:5173    0.0.0.0:0    LISTENING    1234". */
export function parseNetstat(out: string): Listener[] {
  const found: Listener[] = []
  for (const line of out.split(/\r?\n/)) {
    const m = line.trim().match(/^TCP\s+(\S+):(\d+)\s+\S+\s+LISTENING\s+(\d+)$/i)
    if (m) found.push({ host: m[1], port: Number(m[2]), pid: Number(m[3]) })
  }
  return found
}

/** True when `dir` is `folder` or inside it (/a/shop-old is not inside /a/shop). */
export function insideFolder(dir: string, folder: string): boolean {
  const norm = (p: string): string => (IS_WIN ? resolve(p).toLowerCase() : resolve(p))
  const rel = relative(norm(folder), norm(dir))
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

/**
 * Whether a process running from `dir` can be the project's own site: inside the project,
 * but not in its .forge folder, where Forge's own tools run (the Motion editor's server).
 */
export function runsSiteFrom(dir: string, folder: string): boolean {
  return insideFolder(dir, folder) && !insideFolder(dir, join(folder, '.forge'))
}

/**
 * Windows: does a process's command line run something from inside `folder`? Each
 * argument that's an absolute path must sit in the folder (C:\\a\\shop old is not
 * inside C:\\a\\shop). Quoted arguments may hold spaces.
 */
export function commandLineIn(commandLine: string, folder: string): boolean {
  const dir = win32.resolve(folder.replace(/\//g, '\\')).toLowerCase()
  const args = [...commandLine.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(
    (m) => m[1] ?? m[2] ?? m[3] ?? ''
  )
  return args.some((arg) => {
    const p = arg.replace(/\//g, '\\')
    if (!win32.isAbsolute(p)) return false
    const rel = win32.relative(dir, win32.resolve(p).toLowerCase())
    return rel === '' || (!rel.startsWith('..') && !win32.isAbsolute(rel))
  })
}

/** Every listening TCP socket on this computer's own addresses, with its process. */
async function listeners(): Promise<Listener[]> {
  if (IS_WIN) {
    const res = await run('netstat', ['-ano', '-p', 'tcp'], { timeoutMs: 800 })
    return res.code === 0 ? parseNetstat(res.stdout).filter((l) => isLocalHost(l.host)) : []
  }
  const res = await run('lsof', ['-nP', '-iTCP', '-sTCP:LISTEN', '-Fpn'], { timeoutMs: 800 })
  // lsof exits 1 when it can't see some processes but still prints the rest.
  return parseLsofListeners(res.stdout).filter((l) => isLocalHost(l.host))
}

/** Which of these processes run from inside `folder`. */
async function fromFolder(pids: number[], folder: string): Promise<Set<number>> {
  const keep = new Set<number>()
  if (!pids.length) return keep
  if (IS_WIN) {
    const filter = pids.map((p) => `ProcessId=${p}`).join(' OR ')
    const res = await run(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        `Get-CimInstance Win32_Process -Filter '${filter}' | ForEach-Object { "$($_.ProcessId)\`t$($_.CommandLine)" }`
      ],
      { timeoutMs: 1200 }
    )
    if (res.code !== 0) return keep
    for (const line of res.stdout.split(/\r?\n/)) {
      const [pid, ...rest] = line.split('\t')
      const command = rest.join('\t')
      // Forge's own tools in .forge (the Motion editor) aren't the site.
      if (
        Number(pid) &&
        commandLineIn(command, folder) &&
        !commandLineIn(command, join(folder, '.forge'))
      )
        keep.add(Number(pid))
    }
    return keep
  }
  const res = await run('lsof', ['-a', '-p', pids.join(','), '-d', 'cwd', '-Fn'], {
    timeoutMs: 800
  })
  const real = await realpath(folder).catch(() => folder)
  for (const [pid, cwd] of parseLsofCwds(res.stdout))
    if (runsSiteFrom(cwd, folder) || runsSiteFrom(cwd, real)) keep.add(pid)
  return keep
}

/** Answers on `url` within `ms`: 'html' for a web page, 'other' for anything else, null if not. */
async function probe(url: string, ms: number): Promise<'html' | 'other' | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(Math.max(50, ms)),
      redirect: 'manual'
    })
    await res.body?.cancel().catch(() => null)
    return /text\/html/i.test(res.headers.get('content-type') ?? '') ? 'html' : 'other'
  } catch {
    return null
  }
}

/**
 * The dev server already running from `folder`, if there is one: the lowest port whose
 * process runs from the folder and that answers a web request (a web page preferred).
 * `skipPorts` are Forge's own previews. Gives up after about 1.5 seconds.
 */
export async function findRunningServer(
  folder: string,
  skipPorts: ReadonlySet<number> = new Set()
): Promise<RunningServer | null> {
  const deadline = Date.now() + 1500
  try {
    const all = (await listeners()).filter((l) => l.pid !== process.pid && !skipPorts.has(l.port))
    const ours = await fromFolder([...new Set(all.map((l) => l.pid))], folder)
    const ports = [...new Map(all.filter((l) => ours.has(l.pid)).map((l) => [l.port, l])).values()]
    ports.sort((a, b) => a.port - b.port)
    let fallback: RunningServer | null = null
    for (const l of ports) {
      for (const host of ['127.0.0.1', 'localhost']) {
        const left = deadline - Date.now()
        if (left <= 0) return fallback
        const url = `http://${host}:${l.port}/`
        const answer = await probe(url, Math.min(400, left))
        // Shown as localhost either way (see startPreview); the browser finds whichever answers.
        const shown = `http://localhost:${l.port}/`
        if (answer === 'html') return { pid: l.pid, port: l.port, url: shown }
        if (answer) {
          fallback ??= { pid: l.pid, port: l.port, url: shown }
          break
        }
      }
    }
    return fallback
  } catch {
    return null
  }
}

/** Is process `pid` still listening on `port` and still running from inside `folder`? */
export async function stillRunsFrom(pid: number, port: number, folder: string): Promise<boolean> {
  try {
    const listening = (await listeners()).some((l) => l.pid === pid && l.port === port)
    return listening && (await fromFolder([pid], folder)).has(pid)
  } catch {
    return false
  }
}
