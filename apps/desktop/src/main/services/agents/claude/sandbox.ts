import { CACHES, READ, blockedFor } from '../sandbox-paths'
import type { PermissionLevel } from '@shared/models'

// Claude Code's own sandbox for the commands it runs ("Always ask" and "Auto"), passed
// with --settings. Same lists as Codex (sandbox-paths.ts): the project writable, tools
// readable, keys, logins, personal folders and other projects not. Claude Code also
// keeps .git/hooks, .git/config, .claude/ and shell start-up files read-only itself.
// A command the sandbox blocks can only run outside it with the person's OK in Always
// ask (Claude's own reviewer decides in Auto). macOS and Linux only: on Windows Claude
// Code runs commands unsandboxed, as before.

/** "~/x" → Claude's rule path; absolute paths need a leading "//" in permission rules. */
const rulePath = (p: string): string => (p.startsWith('~') ? p : `/${p}`)

/** Settings for `--settings`, or null when commands run without a sandbox (Skip). */
export function sandboxSettings(
  level: PermissionLevel,
  cwd: string,
  otherProjects: string[],
  keep: string[] = []
): Record<string, unknown> | null {
  if (level === 'skip') return null
  const blocked = blockedFor(cwd, otherProjects, keep)
  return {
    sandbox: {
      enabled: true,
      // Auto: commands that stay inside the sandbox run without a card. Always ask keeps
      // Forge's cards for every command.
      autoAllowBashIfSandboxed: level === 'auto',
      allowUnsandboxedCommands: true,
      filesystem: {
        denyRead: blocked,
        allowRead: [...READ, '.', ...keep],
        allowWrite: CACHES
      },
      // Installing packages needs the network, as before.
      network: { allowedDomains: ['*'], allowLocalBinding: true }
    },
    // Claude's own Read, Edit and search tools aren't sandboxed: the same folders are
    // off limits to them too.
    permissions: {
      deny: blocked.flatMap((p) => [`Read(${rulePath(p)})`, `Read(${rulePath(p)}/**)`])
    }
  }
}
