import { homedir } from 'os'
import { join } from 'path'
import { readdir, access, constants } from 'fs/promises'
import type { AgentId } from '@shared/models'
import { which } from './shell-env'
import { IS_WIN } from '../../lib/platform'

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
  const onPath = await which(id, env)
  if (onPath) return onPath
  for (const path of await candidates(id)) if (await isExecutable(path)) return path
  return null
}
