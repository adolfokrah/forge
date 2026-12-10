import { spawnTool as spawn } from '../../lib/spawn'
import { createHash } from 'crypto'
import { createWriteStream } from 'fs'
import { mkdir, rename, rm } from 'fs/promises'
import { join } from 'path'
import { createInterface } from 'readline'
import { shell } from 'electron'
import type { Installable, SetupProgress, ToolStatus } from '@shared/models'
import { emit } from '../../lib/events'
import { run } from '../../lib/process'
import { RUNTIME_DIR, getUserEnv, resetUserEnv, which } from '../agents/shell-env'
import { installManaged } from '../agents/managed'
import { openLoginTerminal } from '../agents/terminal-login'
import { parseAuthStatus } from '../agents/claude/detect'

// Build tools Forge needs (git for versions, Node.js for previews) and guided
// installs for people who have never opened a terminal. Nothing here needs an
// admin password: git comes from Apple's own installer, Node.js and Codex go
// into ~/Forge/runtime.

/** Vite 8 needs Node 20.19+ or 22.12+. */
export const MIN_NODE = [20, 19] as const

const progress = (p: SetupProgress): void => emit('setup:progress', p)

export function nodeIsNewEnough(version: string): boolean {
  const [major, minor] = version.replace(/^v/, '').split('.').map(Number)
  if (major > 22) return true
  if (major === 22) return minor >= 12
  return major > MIN_NODE[0] || (major === MIN_NODE[0] && minor >= MIN_NODE[1])
}

async function detectGit(env: NodeJS.ProcessEnv): Promise<ToolStatus> {
  const bin = await which('git', env)
  // On a fresh Mac, /usr/bin/git exists but only asks to install Apple's tools.
  const res = bin ? await run(bin, ['--version'], { env, timeoutMs: 5000 }) : null
  const version = res?.code === 0 ? (res.stdout.match(/\d+\.\d+(\.\d+)?/)?.[0] ?? null) : null
  return { id: 'git', installed: !!version, version, ok: !!version, note: null }
}

async function detectNode(env: NodeJS.ProcessEnv): Promise<ToolStatus> {
  const bin = await which('node', env)
  const res = bin ? await run(bin, ['--version'], { env, timeoutMs: 5000 }) : null
  const version = res?.code === 0 ? res.stdout.trim().replace(/^v/, '') : null
  if (!version) return { id: 'node', installed: false, version: null, ok: false, note: null }
  const ok = nodeIsNewEnough(version)
  return {
    id: 'node',
    installed: true,
    version,
    ok,
    note: ok
      ? null
      : `Version ${version} is too old. Forge can install a newer one just for itself.`
  }
}

export async function detectTools(): Promise<ToolStatus[]> {
  resetUserEnv()
  const env = await getUserEnv()
  return Promise.all([detectGit(env), detectNode(env)])
}

/* ---------- git: Apple's Command Line Tools ---------- */

async function installGit(): Promise<void> {
  if (process.platform === 'win32') {
    // Git for Windows' own installer; it needs the person's OK, so Forge opens it.
    await shell.openExternal('https://git-scm.com/downloads/win')
    progress({
      target: 'git',
      state: 'waiting',
      percent: null,
      message: 'Download and run “Git for Windows” from the page that opened, then come back.'
    })
    return
  }
  if (process.platform === 'linux') {
    // Linux installs git with the system's own package tool, which needs the person's password.
    await shell.openExternal('https://git-scm.com/downloads/linux')
    progress({
      target: 'git',
      state: 'waiting',
      percent: null,
      message:
        'Install git with your system’s software tool (for example: sudo apt install git), then click Check again.'
    })
    return
  }
  // Opens Apple's installer window. It runs on its own; Forge re-checks until git appears.
  await run('/usr/bin/xcode-select', ['--install'], { timeoutMs: 10_000 })
  progress({
    target: 'git',
    state: 'waiting',
    percent: null,
    message: 'Apple’s installer opened. Click “Install” there. It takes a few minutes.'
  })
}

/* ---------- Node.js: official LTS build into ~/Forge/runtime/node ---------- */

interface NodeRelease {
  version: string
  lts: string | false
}

export function pickLts(releases: NodeRelease[]): NodeRelease | null {
  return releases.find((r) => r.lts && nodeIsNewEnough(r.version)) ?? null
}

async function installNode(): Promise<void> {
  const platform =
    process.platform === 'darwin'
      ? 'darwin'
      : process.platform === 'linux'
        ? 'linux'
        : process.platform === 'win32'
          ? 'win'
          : null
  // Windows builds come as .zip; macOS and Linux as .tar.gz.
  const ext = platform === 'win' ? 'zip' : 'tar.gz'
  const arch = process.arch === 'arm64' ? 'arm64' : process.arch === 'x64' ? 'x64' : null
  if (!platform || !arch) {
    await shell.openExternal('https://nodejs.org/en/download')
    progress({
      target: 'node',
      state: 'waiting',
      percent: null,
      message: 'Install Node.js from the page that opened, then come back.'
    })
    return
  }

  progress({ target: 'node', state: 'running', percent: 0, message: 'Finding the latest Node.js…' })
  const releases = (await (
    await fetch('https://nodejs.org/dist/index.json')
  ).json()) as NodeRelease[]
  const lts = pickLts(releases)
  if (!lts) throw new Error('Could not find a Node.js version to install.')
  const name = `node-${lts.version}-${platform}-${arch}`
  const base = `https://nodejs.org/dist/${lts.version}`

  const sums = await (await fetch(`${base}/SHASUMS256.txt`)).text()
  const expected = sums
    .split('\n')
    .find((l) => l.endsWith(`  ${name}.${ext}`))
    ?.split(/\s+/)[0]
  if (!expected) throw new Error('Could not verify the Node.js download.')

  await mkdir(RUNTIME_DIR, { recursive: true })
  const archive = join(RUNTIME_DIR, `${name}.${ext}`)
  const res = await fetch(`${base}/${name}.${ext}`)
  if (!res.ok || !res.body)
    throw new Error('The Node.js download failed. Check your internet connection.')
  const total = Number(res.headers.get('content-length')) || 0
  const hash = createHash('sha256')
  const out = createWriteStream(archive)
  let got = 0
  let lastPct = -1
  const reader = res.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    hash.update(value)
    got += value.length
    if (!out.write(value)) await new Promise<void>((r) => out.once('drain', () => r()))
    const pct = total ? Math.floor((got / total) * 90) : null
    if (pct !== null && pct !== lastPct) {
      lastPct = pct
      progress({
        target: 'node',
        state: 'running',
        percent: pct,
        message: `Downloading Node.js ${lts.version}…`
      })
    }
  }
  await new Promise<void>((resolve, reject) =>
    out.end((e?: Error | null) => (e ? reject(e) : resolve()))
  )

  // Never run a download that doesn't match the checksum Node.js publishes.
  if (hash.digest('hex') !== expected) {
    await rm(archive, { force: true })
    throw new Error('The Node.js download was damaged. Please try again.')
  }

  progress({ target: 'node', state: 'running', percent: 95, message: 'Unpacking…' })
  // Windows 10+ ships tar.exe, which also opens .zip files.
  const unpack =
    platform === 'win'
      ? await run('tar', ['-xf', archive, '-C', RUNTIME_DIR], { timeoutMs: 300_000 })
      : await run('/usr/bin/tar', ['-xzf', archive, '-C', RUNTIME_DIR], { timeoutMs: 120_000 })
  await rm(archive, { force: true })
  if (unpack.code !== 0) throw new Error('Could not unpack Node.js.')
  await rm(join(RUNTIME_DIR, 'node'), { recursive: true, force: true })
  await rename(join(RUNTIME_DIR, name), join(RUNTIME_DIR, 'node'))
  resetUserEnv()
}

/* ---------- AI helpers ---------- */

/** Runs a command, streaming its output lines as progress messages. */
function runWithProgress(
  target: SetupProgress['target'],
  file: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  timeoutMs = 600_000,
  onStart: (proc: ReturnType<typeof spawn>) => void = () => {}
): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(file, args, { env, stdio: 'pipe' })
    onStart(proc)
    const timer = setTimeout(() => proc.kill(), timeoutMs)
    for (const s of [proc.stdout, proc.stderr]) {
      createInterface({ input: s }).on('line', (line) => {
        // Strip terminal color codes (ESC [ ... m) from installer output.
        const message = line
          .replace(new RegExp(String.fromCharCode(27) + '\\[[0-9;]*m', 'g'), '')
          .trim()
        if (message)
          progress({ target, state: 'running', percent: null, message: message.slice(0, 140) })
      })
    }
    proc.on('error', (e) => {
      clearTimeout(timer)
      reject(e)
    })
    proc.on('exit', (code) => {
      clearTimeout(timer)
      if (code === 0) resolve()
      else reject(new Error('The install did not finish. Please try again.'))
    })
  })
}

/** Forge's own pinned copy of Claude Code or Codex (managed.ts), with download progress. */
async function installAgent(target: 'claude' | 'codex'): Promise<void> {
  await installManaged(target, (p) =>
    progress({ target, state: 'running', percent: p.percent, message: p.message })
  )
  resetUserEnv()
}

export async function install(target: Installable): Promise<void> {
  try {
    if (target === 'git') return await installGit()
    if (target === 'node') await installNode()
    if (target === 'claude' || target === 'codex') await installAgent(target)
    progress({ target, state: 'done', percent: 100, message: 'Installed.' })
  } catch (e) {
    progress({ target, state: 'failed', percent: null, message: (e as Error).message })
  }
}

/** Opens the AI's own sign-in in the browser; finishes when the person has signed in. */
/**
 * The AI's own account sign-in (Claude account or ChatGPT), run unmodified: the program
 * opens the browser and receives the answer through its own local callback. Forge only
 * starts it and shows its progress; it never reads, relays or types a code or token.
 */
/** The browser sign-in each AI is waiting on, so a terminal sign-in can end it. */
const browserSignIns = new Map<'claude' | 'codex', ReturnType<typeof spawn>>()

export async function signIn(
  agent: 'claude' | 'codex',
  binary: string,
  env: NodeJS.ProcessEnv
): Promise<void> {
  const target = agent === 'claude' ? 'claude-login' : 'codex-login'
  progress({
    target,
    state: 'waiting',
    percent: null,
    message: 'Finish signing in in your browser…'
  })
  try {
    const args = agent === 'claude' ? ['auth', 'login', '--claudeai'] : ['login']
    await runWithProgress(target, binary, args, env, 15 * 60_000, (proc) =>
      browserSignIns.set(agent, proc)
    )
    progress({ target, state: 'done', percent: null, message: 'Signed in.' })
  } catch (e) {
    // Ended because the terminal sign-in finished first: that one reports.
    if (browserSignIns.get(agent)?.killed) return
    progress({
      target,
      state: 'failed',
      percent: null,
      message: `${(e as Error).message} You can also sign in in a terminal.`
    })
  } finally {
    browserSignIns.delete(agent)
  }
}

/** Whether the program says it is signed in. */
async function signedIn(
  agent: 'claude' | 'codex',
  binary: string,
  env: NodeJS.ProcessEnv
): Promise<boolean> {
  if (agent === 'claude') {
    const res = await run(binary, ['auth', 'status', '--json'], { env, timeoutMs: 15_000 })
    return parseAuthStatus(res.stdout).loggedIn === true
  }
  const res = await run(binary, ['login', 'status'], { env, timeoutMs: 15_000 })
  return res.code === 0
}

const watching = new Set<'claude' | 'codex'>()

/**
 * "Sign in in a terminal" (terminal-login.ts): opens the computer's own terminal running
 * the program's login, then checks every few seconds (for up to 15 minutes) until the
 * program says it is signed in. Forge never sees what's typed there.
 */
export async function signInInTerminal(
  agent: 'claude' | 'codex',
  binary: string,
  env: NodeJS.ProcessEnv
): Promise<{ opened: boolean; command: string }> {
  const target = agent === 'claude' ? 'claude-login' : 'codex-login'
  const result = await openLoginTerminal(agent, binary, env)
  progress({
    target,
    state: 'waiting',
    percent: null,
    message: result.opened
      ? 'Finish signing in in the terminal window…'
      : 'Run the command below in a terminal, then come back.'
  })
  if (watching.has(agent)) return result
  watching.add(agent)
  void (async () => {
    const end = Date.now() + 15 * 60_000
    try {
      while (Date.now() < end) {
        await new Promise((r) => setTimeout(r, 4000))
        if (await signedIn(agent, binary, env).catch(() => false)) {
          const browser = browserSignIns.get(agent)
          if (browser && !browser.killed) browser.kill()
          progress({ target, state: 'done', percent: null, message: 'Signed in.' })
          return
        }
      }
      progress({
        target,
        state: 'failed',
        percent: null,
        message: 'Forge didn’t see a sign-in. Try again when you’re ready.'
      })
    } finally {
      watching.delete(agent)
    }
  })()
  return result
}
