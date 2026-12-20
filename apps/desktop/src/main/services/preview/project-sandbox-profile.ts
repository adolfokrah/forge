import { homedir } from 'os'
import { join } from 'path'
import { CACHES, READ, blockedFor } from '../agents/sandbox-paths'
import { real, subpaths } from '../agents/opencode/sandbox'

// The macOS sandbox (Seatbelt) for the commands Forge itself runs in a project: its
// dev server, run_server's processes, installs and publish builds. They run code the AI
// writes (scripts, config files, server code), so in "Always ask" and "Auto" they get
// the same shut-out folders as the AI's own commands (sandbox-paths.ts): keys, logins,
// personal folders, shell start-up files and other projects can't be read or changed.
// Writes are an allow-list, as in the AI's own sandbox: the project, package caches,
// the system temp folder and the few folders dev tools keep their state in. Forge's own
// files (its database holds every chat and each project's permission level) can't be
// read or written. Pure: no Electron, no disk.

/**
 * The build caches inside node_modules (Vite's prebundled packages, other tools' caches).
 * A saved version's preview reuses its project's node_modules through a link, so these
 * are the only folders of the project itself it may write.
 */
export const MODULE_CACHES = ['node_modules/.vite', 'node_modules/.cache']

/**
 * Where dev servers and builds keep their own state: Expo, Cloudflare's tools (logs and
 * the local dev registry), Next.js and Astro settings, Electron's downloads.
 */
export const DEV_STATE = [
  '~/.expo',
  '~/Library/Preferences/.wrangler',
  '~/Library/Preferences/cloudflare',
  '~/Library/Preferences/nextjs-nodejs',
  '~/Library/Preferences/astro',
  '~/Library/Caches/electron',
  '~/Library/Caches/electron-builder'
]

export interface ProjectSandboxPlaces {
  /** The folder the command runs in (the project, or a saved version of it). */
  cwd: string
  /** Other folders it reads: the project itself when `cwd` is a version of it. */
  keep: string[]
  otherProjects: string[]
  /**
   * Data folders Forge checked are this project's own (a desktop app run in development
   * keeps its data in ~/Library/Application Support/<name>): read and written.
   */
  appData: string[]
  /** Forge's own files (database, project index): never read or written. */
  forgeFiles: string[]
  home?: string
}

/** The Seatbelt profile for a project's own commands. */
export function projectSandboxProfile(p: ProjectSandboxPlaces): string {
  const home = p.home ?? homedir()
  const r = (list: string[]): string[] => list.map((x) => real(x, home))
  const cwd = real(p.cwd, home)
  const blocked = r(blockedFor(p.cwd, p.otherProjects, p.keep, home))
  const appData = r(p.appData)
  const writable = [
    cwd,
    ...r(CACHES),
    ...r(DEV_STATE),
    ...appData,
    ...r(p.keep).flatMap((k) => MODULE_CACHES.map((c) => join(k, c))),
    '/private/tmp',
    '/private/var/folders',
    '/dev'
  ]
  const lines = ['(version 1)', '(allow default)']
  if (blocked.length) lines.push(`(deny file-read* file-write* ${subpaths(blocked)})`)
  lines.push(
    `(allow file-read* ${subpaths([cwd, ...r(p.keep), ...r(READ), ...appData])})`,
    '(deny file-write*)',
    `(allow file-write* ${subpaths(writable)})`
  )
  if (p.forgeFiles.length) lines.push(`(deny file-read* file-write* ${subpaths(r(p.forgeFiles))})`)
  return lines.join('\n')
}
