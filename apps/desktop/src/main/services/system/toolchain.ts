import { shell } from 'electron'
import type { Installable, ToolStatus } from '@shared/models'
import { run } from '../../lib/process'
import { getUserEnv, resetUserEnv, which } from '../agents/shell-env'
import { installManaged, type InstallProgress } from '../agents/managed'
import { installDeepSeek } from '../agents/deepseek/install'
import { installAntigravity } from '../agents/antigravity/install'
import { installNode } from './install-node'
import { nodeIsNewEnough } from './node-version'
import { progress } from './setup-progress'

// Build tools Forge needs (git for versions, Node.js for previews) and guided
// installs for people who have never opened a terminal. Nothing here needs an
// admin password: git comes from Apple's own installer, Node.js and Codex go
// into ~/Forge/runtime.

export { MIN_NODE, nodeIsNewEnough, pickLts } from './node-version'
export { signIn, signInInTerminal } from './agent-sign-in'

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

/** Which build tools are installed, and whether they're new enough. */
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

/* ---------- AI helpers ---------- */

/** Forge's own pinned copy of Claude Code, Codex or Gemini, with download progress. */
async function installAgent(target: 'claude' | 'codex' | 'antigravity'): Promise<void> {
  const onProgress = (p: InstallProgress): void =>
    progress({ target, state: 'running', percent: p.percent, message: p.message })
  if (target === 'antigravity') await installAntigravity(onProgress)
  else await installManaged(target, onProgress)
  resetUserEnv()
}

/** Installs a tool in the background; progress goes out as setup:progress events. */
export async function install(target: Installable): Promise<void> {
  try {
    if (target === 'git') return await installGit()
    if (target === 'node') await installNode()
    if (target === 'claude' || target === 'codex' || target === 'antigravity')
      await installAgent(target)
    if (target === 'deepseek')
      await installDeepSeek((p) =>
        progress({ target, state: 'running', percent: p.percent, message: p.message })
      )
    progress({ target, state: 'done', percent: 100, message: 'Installed.' })
  } catch (e) {
    progress({ target, state: 'failed', percent: null, message: (e as Error).message })
  }
}
