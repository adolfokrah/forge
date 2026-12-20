import { homedir } from 'os'
import { join } from 'path'
import { READ, blockedFor } from '../agents/sandbox-paths'
import { real, subpaths } from '../agents/opencode/sandbox'

// The macOS sandbox (Seatbelt) for the commands Forge itself runs in a project: its
// dev server, run_server's processes, installs and publish builds. They run code the AI
// writes (scripts, config files, server code), so in "Always ask" and "Auto" they get
// the same shut-out folders as the AI's own commands (sandbox-paths.ts): keys, logins,
// personal folders, shell start-up files and other projects can't be read or changed.
// Writing anywhere else stays allowed, because dev tools keep their state in many places
// (~/.expo, ~/Library/Preferences, the system temp folder…). Pure: no Electron, no disk.

/** Where Electron apps keep their data on macOS (inside a shut-out folder). */
const APP_SUPPORT = '~/Library/Application Support'
/** macOS starts what is in here at login: never written by a project's commands. */
const LOGIN_ITEMS = ['~/Library/LaunchAgents']

export interface ProjectSandboxPlaces {
  /** The folder the command runs in (the project, or a saved version of it). */
  cwd: string
  /** Other folders it reads: the project itself when `cwd` is a version of it. */
  keep: string[]
  otherProjects: string[]
  /**
   * The project's app names (package.json `productName` and `name`): a desktop app run
   * in development keeps its data in ~/Library/Application Support/<name>.
   */
  appNames: string[]
  home?: string
}

/** The Seatbelt profile for a project's own commands. */
export function projectSandboxProfile(p: ProjectSandboxPlaces): string {
  const home = p.home ?? homedir()
  const r = (list: string[]): string[] => list.map((x) => real(x, home))
  const cwd = real(p.cwd, home)
  const keep = r(p.keep)
  const blocked = r(blockedFor(p.cwd, p.otherProjects, p.keep, home))
  const names = p.appNames.filter((n) => /^[\w .@()-]{1,100}$/.test(n) && !/^\.+$/.test(n))
  const appData = r([...names, 'Electron'].map((n) => join(APP_SUPPORT, n)))
  const lines = ['(version 1)', '(allow default)']
  if (blocked.length) lines.push(`(deny file-read* file-write* ${subpaths(blocked)})`)
  lines.push(
    `(allow file-read* ${subpaths([...keep, ...r(READ)])})`,
    `(allow file-read* file-write* ${subpaths([cwd, ...appData])})`,
    `(deny file-write* ${subpaths(r(LOGIN_ITEMS))})`
  )
  return lines.join('\n')
}
