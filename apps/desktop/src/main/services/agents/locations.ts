import { homedir } from 'os'
import { join } from 'path'
import { readdir, access, constants } from 'fs/promises'
import type { AgentId } from '@shared/models'
import { which } from './shell-env'
import { IS_WIN } from '../../lib/platform'
import { managedAgent } from './managed'
import { agentEnv } from './agent-env'
import { managedDeepSeek } from './deepseek/install'
import { managedAntigravity } from './antigravity/install'

// Many people never install the CLIs on their PATH: they get them bundled inside
// a desktop app or an editor extension. Look there after PATH.

/** Picks the newest `openai.chatgpt-<version>-<platform>` extension folder. */
export function newestExtensionDir(names: string[], prefix: string): string | null {
  const parse = (n: string): number[] =>
    (n.slice(prefix.length).match(/^\d+(\.\d+)*/)?.[0] ?? '0').split('.').map(Number)
  const matches = names.filter((n) => n.startsWith(prefix))
  if (!matches.length) return null
  return matches.sort((a, b) => {
    const [x, y] = [parse(a), parse(b)]
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const d = (y[i] ?? 0) - (x[i] ?? 0)
      if (d) return d
    }
    return 0
  })[0]
}

async function vscodeExtensionBinary(prefix: string, binary: string): Promise<string[]> {
  const root = join(homedir(), '.vscode/extensions')
  const dir = newestExtensionDir(await readdir(root).catch(() => []), prefix)
  if (!dir) return []
  const arch = process.arch === 'arm64' ? 'aarch64' : 'x86_64'
  return [
    join(root, dir, `bin/macos-${arch}`, binary),
    join(root, dir, `bin/linux-${arch}`, binary),
    join(root, dir, `bin/windows-${arch}`, binary)
  ]
}

async function candidates(id: AgentId): Promise<string[]> {
  // OpenCode's own installer puts it in ~/.opencode/bin.
  if (id === 'opencode')
    return [join(homedir(), '.opencode', 'bin', IS_WIN ? 'opencode.exe' : 'opencode')]
  if (id === 'antigravity') {
    return IS_WIN
      ? [join(homedir(), '.local', 'bin', 'agy.exe')]
      : [join(homedir(), '.local', 'bin', 'agy'), '/opt/homebrew/bin/agy', '/usr/local/bin/agy']
  }
  if (IS_WIN) {
    return id === 'claude'
      ? [join(homedir(), '.local', 'bin', 'claude.exe')]
      : [
          join(homedir(), 'Forge', 'runtime', 'npm-global', 'codex.cmd'),
          ...(await vscodeExtensionBinary('openai.chatgpt-', 'codex.exe'))
        ]
  }
  if (id === 'claude') {
    return [join(homedir(), '.claude/local/claude')]
  }
  return [
    join(homedir(), 'Forge/runtime/npm-global/bin/codex'),
    '/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex',
    '/Applications/Codex.app/Contents/Resources/codex-cli/bin/codex',
    ...(await vscodeExtensionBinary('openai.chatgpt-', 'codex'))
  ]
}

async function isExecutable(path: string): Promise<boolean> {
  try {
    await access(path, IS_WIN ? constants.F_OK : constants.X_OK)
    return true
  } catch {
    return false
  }
}

/** Finds an agent CLI: the user's PATH first, then known bundled locations. */
export async function findAgentBinary(id: AgentId, env: NodeJS.ProcessEnv): Promise<string | null> {
  const onPath = await which(id === 'antigravity' ? 'agy' : id, env)
  if (onPath) return onPath
  for (const path of await candidates(id)) if (await isExecutable(path)) return path
  return null
}

/** Only while developing Forge (electron-vite dev): fall back to the developer's own CLIs. */
// FORGE_MANAGED_ONLY=1 tests first-run set-up in dev, without falling back to the installed CLIs.
export const DEV = !!process.env['ELECTRON_RENDERER_URL'] && !process.env['FORGE_MANAGED_ONLY']

export interface AgentProgram {
  bin: string
  /** The environment to start it with (see agent-env.ts). */
  env: NodeJS.ProcessEnv
  version: string | null
  /** Forge's own pinned copy (managed.ts), not one found on this computer. */
  managed: boolean
  /** DeepSeek only: the launcher the Node binary runs (`@deepseek-ai/dsh/lib/bin.js`). */
  launcher?: string
}

/**
 * The program Forge runs for an AI: its own pinned copy. While developing Forge, the
 * developer's installed CLI is used when Forge's copy isn't set up yet.
 */
export async function agentProgram(
  id: AgentId,
  userEnv: NodeJS.ProcessEnv,
  opts: { allowInstalled?: boolean } = {}
): Promise<AgentProgram | null> {
  if (id === 'antigravity') {
    const env = agentEnv('antigravity', userEnv)
    const own = await managedAntigravity()
    if (own)
      return {
        bin: own.bin,
        // Google only honours the exact value "true" for this switch.
        env: { ...env, AGY_CLI_DISABLE_AUTO_UPDATE: 'true' },
        version: own.version,
        managed: true
      }
    if (!(opts.allowInstalled ?? DEV)) return null
    const bin = await findAgentBinary('antigravity', env)
    if (!bin) return null
    console.log(
      `[forge] Using the installed antigravity at ${bin} (Forge's own copy isn't set up).`
    )
    return { bin, env, version: null, managed: false }
  }
  if (id === 'deepseek') {
    const own = await managedDeepSeek()
    if (!own) return null
    return {
      bin: own.node,
      launcher: own.launcher,
      env: agentEnv('deepseek', userEnv),
      version: own.version,
      managed: true
    }
  }
  const env = id === 'claude' ? await withAnthropicKey(userEnv) : userEnv
  const own = await managedAgent(id)
  if (own)
    return {
      bin: own.bin,
      env: agentEnv(id, env, { pathDir: own.pathDir }),
      version: own.version,
      managed: true
    }
  if (!(opts.allowInstalled ?? DEV)) return null
  const bin = await findAgentBinary(id, env)
  if (!bin) return null
  console.log(`[forge] Using the installed ${id} at ${bin} (Forge's own copy isn't set up).`)
  return { bin, env: agentEnv(id, env), version: null, managed: false }
}

/** An Anthropic API key added in Forge reaches Claude, and only Claude. */
async function withAnthropicKey(env: NodeJS.ProcessEnv): Promise<NodeJS.ProcessEnv> {
  try {
    const { anthropicKey } = await import('./api-keys')
    const key = anthropicKey()
    return key ? { ...env, ANTHROPIC_API_KEY: key } : env
  } catch {
    return env
  }
}
