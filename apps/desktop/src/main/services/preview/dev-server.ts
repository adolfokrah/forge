import { spawnTool as spawn } from '../../lib/spawn'
import { groupOptions, killTree, shellCommand } from '../../lib/platform'
import { createInterface } from 'readline'
import type { PreviewStatus } from '@shared/models'
import { emit } from '../../lib/events'
import { getUserEnv } from '../agents/shell-env'
import { devCommand, findPackageManager, type DevCommand } from '../projects/package-manager'
import { forget, remember } from './leftovers'
import { findRunningServer, stillRunsFrom } from './running-servers'
import { choosePort, withPort } from './port'
import { stopAllProcesses, stopProcesses } from './processes'
import { inProjectSandbox } from './project-sandbox'

interface Running {
  stop: () => void
  status: PreviewStatus
  /** The port Forge's own server listens on (none when showing a server already running). */
  port?: number
}

const servers = new Map<string, Running>()
/** The command the AI ran each project's website with (run_server), reused on restarts. */
const commands = new Map<string, string>()
const LOG_LIMIT = 500
const logs = new Map<string, string[]>()

function setStatus(projectId: string, status: PreviewStatus): void {
  const running = servers.get(projectId)
  if (running) running.status = status
  emit('preview:status', { projectId, status })
}

/** The Logs tab of the website's server (other processes have tabs of their own). */
export const SERVER_STREAM = 'Server'

/** Adds a line to one of the project's Logs tabs (all of them make up its preview log). */
export function log(projectId: string, line: string, stream = SERVER_STREAM): void {
  const lines = logs.get(projectId) ?? []
  lines.push(line)
  if (lines.length > LOG_LIMIT) lines.splice(0, lines.length - LOG_LIMIT)
  logs.set(projectId, lines)
  emit('preview:log', { projectId, line, stream })
}

export async function waitUntilUp(
  url: string,
  isAlive: () => boolean,
  timeoutMs = 60_000
): Promise<boolean> {
  const end = Date.now() + timeoutMs
  while (Date.now() < end && isAlive()) {
    try {
      const res = await fetch(url)
      if (res.ok) return true
    } catch {
      // not listening yet
    }
    await new Promise((r) => setTimeout(r, 300))
  }
  return false
}

export function previewStatus(projectId: string): PreviewStatus {
  return servers.get(projectId)?.status ?? { state: 'stopped' }
}

export function previewLogs(projectId: string): string[] {
  return logs.get(projectId) ?? []
}

let attachedStopped: (projectId: string) => void = () => {}
/** What to do when a server Forge was showing (but didn't start) stops: start Forge's own. */
export function onAttachedStopped(fn: (projectId: string) => void): void {
  attachedStopped = fn
}

/** The ports of the previews Forge started itself, so they're never mistaken for the person's. */
function ownPorts(): Set<number> {
  const ports = new Set<number>()
  for (const r of servers.values()) if (r.port) ports.add(r.port)
  return ports
}

/**
 * Shows a dev server that was already running from the project's folder instead of
 * starting a second one. Forge doesn't own it: stopping the preview only lets go of it,
 * and if it stops on its own the preview goes back to "stopped" so Forge starts its own.
 */
async function attach(projectId: string, dir: string): Promise<PreviewStatus | null> {
  const found = await findRunningServer(dir, ownPorts())
  return found ? attachTo(projectId, found) : null
}

/** Shows a server Forge didn't start (its process, port and address). */
function attachTo(
  projectId: string,
  { pid, port, url }: { pid: number; port: number; url: string }
): PreviewStatus {
  const watch = setInterval(() => {
    try {
      process.kill(pid, 0)
    } catch {
      // It stopped: let go, so reopening the preview starts Forge's own server.
      if (servers.get(projectId)?.stop !== stop) return
      clearInterval(watch)
      servers.delete(projectId)
      log(projectId, `The server on port ${port} stopped, so Forge is starting its own.`)
      emit('preview:status', { projectId, status: { state: 'stopped' } })
      attachedStopped(projectId)
    }
  }, 3000)
  watch.unref?.()
  const stop = (): void => clearInterval(watch)
  const status: PreviewStatus = { state: 'running', url, attached: { port, pid } }
  servers.set(projectId, { stop, status })
  log(
    projectId,
    `Using the server already running on port ${port}. Forge didn't start it, so its output shows where it was started.`
  )
  setStatus(projectId, status)
  return status
}

export async function startPreview(
  projectId: string,
  dir: string,
  /** Where .forge/start.json lives (a version preview uses its project's). */
  configDir = dir,
  /**
   * `attach`: show a server already running from `dir` if there is one (never for version
   * previews). `command`: what to run (the AI's run_server), instead of the start file.
   */
  opts: { attach?: boolean; command?: string; owner?: string } = {}
): Promise<PreviewStatus> {
  const existing = servers.get(projectId)
  if (existing && existing.status.state !== 'failed') return existing.status
  if (opts.attach) {
    const attached = await attach(projectId, dir)
    if (attached) return attached
  }

  const env = await getUserEnv()
  // The project's own port when it's free, so its address stays the same between runs.
  const port = await choosePort(dir, ownPorts())
  // The server only listens on 127.0.0.1 (never the network). Forge checks it there, but
  // shows it as localhost, the address sign-in redirects and cookies are usually set up for;
  // the browser falls back to 127.0.0.1 when localhost's IPv6 address doesn't answer.
  const url = `http://127.0.0.1:${port}/`
  const shown = `http://localhost:${port}/`
  if (opts.command) commands.set(projectId, opts.command)
  const command = opts.command ?? commands.get(projectId)
  const cmd: DevCommand = command ? { kind: 'shell', command } : await devCommand(configDir, port)
  const pm = cmd.kind === 'vite' ? await findPackageManager(env, dir) : null
  const [plainBin, plainArgs] = pm
    ? [pm.bin, pm.run('dev', cmd.kind === 'vite' ? cmd.args : [])]
    : shellCommand(cmd.kind === 'shell' ? withPort(cmd.command, port) : '')
  // It runs code the AI writes: shut out of keys, logins and personal folders.
  // `owner`: the real project behind a saved version's preview (its permission level counts).
  const owner = opts.owner ?? projectId
  const [bin, args] = await inProjectSandbox(owner, dir, plainBin, plainArgs, configDir)

  // Started so that stopping it also stops the dev server's children (see killTree).
  const proc = spawn(bin, args, {
    cwd: dir,
    env: { ...env, PORT: String(port), HOST: '127.0.0.1', BROWSER: 'none' },
    ...groupOptions,
    stdio: 'pipe'
  })
  if (proc.pid) remember(proc.pid, dir)
  const stop = (): void => {
    if (proc.pid) killTree(proc.pid)
    else proc.kill()
  }
  servers.set(projectId, { stop, status: { state: 'starting' }, port })
  setStatus(projectId, { state: 'starting' })
  log(projectId, pm ? `$ ${pm.name} ${plainArgs.join(' ')}` : `$ ${plainArgs[1]}`)

  // Vite refuses to start a second server for the same project and names the one running
  // (a leftover from an earlier Forge, or one the person started): Forge shows that one.
  let holder: { pid: number; port: number; url: string } | null = null
  // The address the server prints ("Local: http://localhost:5173/"): a command that ignores
  // $PORT still shows.
  let heard: string | null = null
  for (const stream of [proc.stdout, proc.stderr]) {
    if (stream)
      createInterface({ input: stream }).on('line', (line) => {
        log(projectId, line)
        holder ??= viteLockHolder(line)
        heard ??= localAddressIn(line)
      })
  }
  let alive = true
  proc.on('exit', (code) => {
    alive = false
    if (proc.pid) forget(proc.pid)
    if (servers.get(projectId)?.stop !== stop) return
    servers.delete(projectId)
    if (holder) {
      log(projectId, `Another server for this project is already running (PID ${holder.pid}).`)
      attachTo(projectId, holder)
      return
    }
    const s =
      code === 0 || code === null
        ? { state: 'stopped' as const }
        : { state: 'failed' as const, message: 'The preview stopped.' }
    emit('preview:status', { projectId, status: s })
  })

  // A desktop app opens its own window: it's up once its debugging port answers (the
  // addresses it prints are its window's contents, never shown in a browser).
  const ownWindow = opensWindow(cmd.kind === 'shell' ? cmd.command : '')
  // Next.js and friends compile on first visit, so give them longer.
  const found = await waitForAddress(
    [ownWindow ? `${url}json/version` : url],
    () => (ownWindow ? null : heard),
    () => alive,
    120_000
  )
  // It gave way to a server already running for the project: that one shows.
  const taken = servers.get(projectId)?.status
  if (!found && taken?.state === 'running' && taken.attached) return taken
  const up = !!found
  const status: PreviewStatus = found
    ? { state: 'running', url: found === url || ownWindow ? shown : found }
    : {
        state: 'failed',
        message: ownWindow ? 'Your app did not open.' : 'The preview did not start.'
      }
  if (alive || !up) setStatus(projectId, status)
  return status
}

/**
 * "Let Forge run it": closes the server Forge was showing so Forge can start its own,
 * which it can see the output of. The other server is only closed if the same process
 * still listens on that port and still runs from the project's folder; otherwise Forge
 * just lets go of it. Returns true when it was closed.
 */
export async function releaseAttached(projectId: string, dir: string): Promise<boolean> {
  const status = previewStatus(projectId)
  if (status.state !== 'running' || !status.attached) return false
  const { pid, port } = status.attached
  const ours = await stillRunsFrom(pid, port, dir)
  stopPreview(projectId)
  if (!ours) return false
  // Only the process that was checked: its terminal job may hold other things.
  try {
    process.kill(pid, 'SIGTERM')
  } catch {
    // already gone
  }
  // Give it a moment to let go of the port.
  for (let i = 0; i < 15; i++) {
    try {
      process.kill(pid, 0)
    } catch {
      break
    }
    await new Promise((r) => setTimeout(r, 200))
  }
  log(projectId, `Closed the server on port ${port} so Forge can run the preview itself.`)
  return true
}

/** Stops only the project's website server (its other processes keep running). */
export function stopSite(projectId: string): void {
  const running = servers.get(projectId)
  if (!running) return
  servers.delete(projectId)
  running.stop()
}

/** Stops Forge's own preview server (and the project's other processes); a server that was already running is only let go of. */
export function stopPreview(projectId: string): void {
  stopProcesses(projectId)
  const running = servers.get(projectId)
  if (!running) return
  servers.delete(projectId)
  running.stop()
}

export function stopAllPreviews(): void {
  for (const id of [...servers.keys()]) stopPreview(id)
  stopAllProcesses()
}

/**
 * The server Vite says already runs this project ("Found another Vite dev process for
 * this project at http://localhost:5173/ (PID 1234)"), or null for any other line.
 */
export function viteLockHolder(line: string): { pid: number; port: number; url: string } | null {
  // eslint-disable-next-line no-control-regex
  const plain = line.replace(/\u001b\[[0-9;]*m/g, '')
  const m =
    /Found another Vite dev process for this project at (http:\/\/(?:localhost|127\.0\.0\.1):(\d+)\/?)\S*\s*\(PID (\d+)\)/.exec(
      plain
    )
  if (!m) return null
  return { url: `http://localhost:${m[2]}/`, port: Number(m[2]), pid: Number(m[3]) }
}

/**
 * A local address a server printed ("➜  Local:   http://localhost:5173/"), as Forge shows
 * it (localhost), or null. Network addresses (192.168…) aren't the preview's.
 */
export function localAddressIn(line: string): string | null {
  // eslint-disable-next-line no-control-regex
  const plain = line.replace(/\u001b\[[0-9;]*m/g, '')
  const m = /\bhttps?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1?\]):(\d{2,5})/.exec(plain)
  return m ? `http://localhost:${m[1]}/` : null
}

/** Any HTTP answer from the address (a 404 still means a server is listening there). */
async function answers(address: string): Promise<boolean> {
  try {
    await fetch(address.replace('//localhost:', '//127.0.0.1:'), {
      signal: AbortSignal.timeout(2000)
    })
    return true
  } catch {
    return false
  }
}

/**
 * Waits for the server to answer at one of `addresses`, or at the address it prints
 * (`heard`). Returns the address that answered, or null when it stopped or took too long.
 */
export async function waitForAddress(
  addresses: string[],
  heard: () => string | null,
  isAlive: () => boolean,
  timeoutMs: number
): Promise<string | null> {
  const end = Date.now() + timeoutMs
  while (Date.now() < end && isAlive()) {
    for (const a of [...addresses, heard()].filter((x): x is string => !!x))
      if (await answers(a)) return a
    await new Promise((r) => setTimeout(r, 300))
  }
  return null
}

/**
 * Whether a start command opens a desktop app's own window on the debugging port (Forge's
 * Electron starter: `electron-vite dev --remoteDebuggingPort $PORT`).
 */
export function opensWindow(command: string): boolean {
  return /--remote-?debugging-?port/i.test(command)
}
