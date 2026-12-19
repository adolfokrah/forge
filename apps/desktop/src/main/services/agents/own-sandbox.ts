import { realpathSync } from 'fs'
import { dirname } from 'path'
import type { Turn, Program, HarnessHost } from '@forge/harness'
import { sandboxed } from './opencode/sandbox'

/**
 * Starts an ACP agent with no sandbox of its own (Grok, Muse) inside Forge's macOS sandbox
 * in "Always ask" and "Auto", as OpenCode is: the project writable, keys, logins, personal
 * folders and other projects closed; its own folders (`own`) open to it.
 */
export function agentSandbox(own: string[]) {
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
        own,
        ownRead: []
      },
      program.bin,
      args
    )
}
