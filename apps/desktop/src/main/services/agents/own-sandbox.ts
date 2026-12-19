import { realpathSync } from 'fs'
import { dirname } from 'path'
import type { Turn, Program, HarnessHost } from '@forge/harness'
import { sandboxed } from './opencode/sandbox'

/**
 * Starts an ACP agent with no sandbox of its own (Grok, Muse) inside Forge's macOS sandbox
 * in "Always ask" and "Auto", as OpenCode is: the project writable, keys, logins, personal
 * folders and other projects closed; its own folders open to it. `own` reads them from the
 * agent's environment, so a custom GROK_HOME or XDG_* folder stays open too.
 */
export type Env = Record<string, string | undefined>

export function agentSandbox(own: (env: Env) => string[]) {
  return (turn: Turn, program: Program, args: string[], host: HarnessHost) =>
    sandboxed(
      turn.permissions,
      {
        cwd: turn.cwd,
        otherProjects: turn.otherProjects,
        keep: [
          dirname(realpathSync(program.bin)),
          host.dataDir,
          turn.forgePluginDir,
          ...turn.tools.pluginDirs,
          ...turn.tools.skillRoots
        ],
        own: own({ ...process.env, ...program.env }),
        ownRead: []
      },
      program.bin,
      args
    )
}

/** `$name` when set (and absolute), else the default. */
export function envDir(env: Env, name: string, fallback: string): string {
  const v = env[name]
  return v && v.startsWith('/') ? v : fallback
}
