import { realpathSync } from 'fs'
import { homedir } from 'os'
import { join } from 'path'
import type { PermissionLevel } from '@shared/models'
import { CACHES, READ, blockedFor } from '../sandbox-paths'

// OpenCode has no sandbox of its own, so on macOS Forge starts it inside one (Seatbelt,
// `sandbox-exec`) in "Always ask" and "Auto": the same lists as Claude's and Codex's
// (sandbox-paths.ts). Everything OpenCode and the commands it runs do is inside it: the
// project writable, tools readable, keys, logins, personal folders and other projects
// not. OpenCode's own folders stay open to it (its sign-ins, sessions and cache).
// Skip runs it as it is, as on Windows and Linux.

export const SANDBOX_EXEC = '/usr/bin/sandbox-exec'

/** OpenCode's own folders: read and written by OpenCode itself. */
const OWN = ['~/.local/share/opencode', '~/.local/state/opencode', '~/.cache/opencode']
/** Its global settings: read only. */
const OWN_READ = ['~/.config/opencode']

/** A real, absolute path ("~/x" expanded, /var as /private/var), quoted for a profile. */
export function real(p: string, home: string): string {
  const abs = p === '~' ? home : p.startsWith('~/') ? join(home, p.slice(2)) : p
  try {
    return realpathSync(abs)
  } catch {
    // Not there (yet): macOS's own links resolved by hand.
    return abs.replace(/^\/(var|tmp|etc)(\/|$)/, '/private/$1$2')
  }
}
const quote = (p: string): string => JSON.stringify(p)
export const subpaths = (paths: string[]): string =>
  paths.map((p) => `(subpath ${quote(p)})`).join(' ')

export interface SandboxPlaces {
  cwd: string
  otherProjects: string[]
  /** Folders the agent needs that a blocked folder may hold (the program, Forge's skills). */
  keep: string[]
  /** The agent's own folders, read and written (its sign-in, sessions, cache). OpenCode's by default. */
  own?: string[]
  /** Its own settings, read only. */
  ownRead?: string[]
  home?: string
}

/** The Seatbelt profile for a turn: blocked reads, and writes only where they belong. */
export function sandboxProfile(p: SandboxPlaces): string {
  const home = p.home ?? homedir()
  const r = (list: string[]): string[] => list.map((x) => real(x, home))
  const cwd = real(p.cwd, home)
  const keep = r(p.keep)
  const own = r(p.own ?? OWN)
  const ownRead = r(p.ownRead ?? OWN_READ)
  const blocked = r(blockedFor(p.cwd, p.otherProjects, p.keep, home))
  const writable = [cwd, ...r(CACHES), ...own, '/private/tmp', '/private/var/folders', '/dev']
  return [
    '(version 1)',
    '(allow default)',
    `(deny file-read* ${subpaths(blocked)})`,
    `(allow file-read* ${subpaths([cwd, ...keep, ...r(READ), ...own, ...ownRead])})`,
    '(deny file-write*)',
    `(allow file-write* ${subpaths(writable)})`
  ].join('\n')
}

/** The command that starts an agent (OpenCode, Grok, Muse) in its sandbox, or null to start it as it is. */
export function sandboxed(
  level: PermissionLevel,
  places: SandboxPlaces,
  bin: string,
  args: string[],
  platform = process.platform
): { bin: string; args: string[] } | null {
  if (level === 'skip' || platform !== 'darwin') return null
  return { bin: SANDBOX_EXEC, args: ['-p', sandboxProfile(places), bin, ...args] }
}
