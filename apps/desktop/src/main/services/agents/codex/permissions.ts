import { isAbsolute, relative } from 'path'

// What commands Codex runs may read and write ("Always ask" and "Auto"), as Codex
// permission profiles. Codex's own sandbox (workspace-write) lets commands read the
// whole disk; these keep the project writable and the rest of the disk readable for
// tools (Node, Homebrew, git, package caches), but shut out keys, logins, browser and
// app data, personal folders, shell history and the person's other Forge projects.
//
// Deny-list, not allow-list: tools like Node look at every folder above the project
// (lstat ~, ~/Forge…), so blocking the home folder as a whole breaks installs. Paths
// that don't exist on a platform are skipped by Codex.

export const BUILD_PROFILE = 'forge'
export const PLAN_PROFILE = 'forge-plan'

type Access = 'read' | 'write' | 'deny'

/** Never readable by commands. Home-relative; Codex expands ~ on every platform. */
const DENY = [
  // Keys and logins
  '~/.ssh',
  '~/.gnupg',
  '~/.aws',
  '~/.azure',
  '~/.kube',
  '~/.docker',
  '~/.config',
  '~/.netrc',
  '~/.npmrc',
  '~/.yarnrc',
  '~/.yarnrc.yml',
  '~/.pypirc',
  '~/.git-credentials',
  '~/.terraform.d',
  '~/.vault-token',
  '~/.cargo/credentials',
  '~/.cargo/credentials.toml',
  '~/.password-store',
  '~/.local/share/keyrings',
  // AI tools' own logins and chats
  '~/.codex',
  '~/.claude',
  '~/.claude.json',
  '~/.gemini',
  '~/.cursor',
  // Shell start-up files (they often export API keys) and history
  '~/.zshrc',
  '~/.zshenv',
  '~/.zprofile',
  '~/.zsh_history',
  '~/.zsh_sessions',
  '~/.bashrc',
  '~/.bash_profile',
  '~/.bash_history',
  '~/.profile',
  '~/.python_history',
  '~/.node_repl_history',
  '~/.psql_history',
  '~/.mysql_history',
  // Personal folders
  '~/Desktop',
  '~/Documents',
  '~/Downloads',
  '~/Pictures',
  '~/Movies',
  '~/Music',
  '~/Videos',
  '~/OneDrive',
  '~/Dropbox',
  // Browsers and app data (Forge's own database is in here too)
  '~/.mozilla',
  '~/Library/Application Support',
  '~/Library/Keychains',
  '~/Library/Cookies',
  '~/Library/Mail',
  '~/Library/Messages',
  '~/Library/Safari',
  '~/Library/Accounts',
  '~/Library/Calendars',
  '~/Library/Containers',
  '~/Library/Group Containers',
  '~/Library/Mobile Documents',
  '~/AppData/Roaming',
  '~/AppData/Local/Google',
  '~/AppData/Local/Microsoft',
  '~/AppData/Local/BraveSoftware',
  '~/AppData/Local/Mozilla'
]

/** Readable again inside a denied folder: git's own settings, Node version managers. */
const READ = [
  '~/.config/git',
  '~/.config/pnpm',
  '~/Library/Application Support/fnm',
  '~/AppData/Roaming/npm',
  '~/AppData/Roaming/fnm',
  '~/AppData/Roaming/nvm'
]

/** Package caches installs write to (when building, never while planning). */
const CACHES = [
  '~/.npm',
  '~/.pnpm-store',
  '~/.yarn',
  '~/.bun',
  '~/.cache',
  '~/.local/share/pnpm',
  '~/Library/pnpm',
  '~/Library/Caches/pnpm',
  '~/Library/Caches/Yarn',
  '~/Library/Caches/ms-playwright',
  '~/Library/Caches/node-gyp',
  '~/Library/Caches/Cypress',
  '~/AppData/Local/npm-cache',
  '~/AppData/Local/pnpm',
  '~/AppData/Local/pnpm-cache',
  '~/AppData/Local/Yarn',
  '~/AppData/Local/ms-playwright'
]

/** Other folders that aren't the project or a folder above it (another project inside it is fine to block). */
export function otherFolders(cwd: string, folders: string[]): string[] {
  return folders.filter((f) => {
    const up = relative(f, cwd)
    return f !== cwd && (up.startsWith('..') || isAbsolute(up))
  })
}

function filesystem(write: boolean, otherProjects: string[]): Record<string, unknown> {
  const fs: Record<string, unknown> = { ':root': 'read' }
  for (const p of [...DENY, ...otherProjects]) fs[p] = 'deny'
  for (const p of READ) fs[p] = 'read'
  for (const p of CACHES) fs[p] = write ? 'write' : 'read'
  fs[':tmpdir'] = write ? 'write' : 'read'
  fs[':slash_tmp'] = write ? 'write' : 'read'
  const project: Record<string, Access> = { '.': write ? 'write' : 'read' }
  // As in Codex's own workspace profile: the repository and agent settings stay read-only.
  for (const p of ['.git', '.codex', '.agents']) project[p] = 'read'
  fs[':workspace_roots'] = project
  return fs
}

/**
 * Codex config for the two profiles: building (project writable, online for installs)
 * and planning (nothing writable, offline). "Always ask" still asks before anything
 * outside these.
 */
export function permissionProfiles(
  selected: typeof BUILD_PROFILE | typeof PLAN_PROFILE,
  otherProjects: string[]
): Record<string, unknown> {
  return {
    default_permissions: selected,
    permissions: {
      [BUILD_PROFILE]: {
        description: 'Forge: write the project, read tools, no keys or personal files',
        filesystem: filesystem(true, otherProjects),
        network: { enabled: true }
      },
      [PLAN_PROFILE]: {
        description: 'Forge plan: read-only, no keys or personal files',
        filesystem: filesystem(false, otherProjects),
        network: { enabled: false }
      }
    }
  }
}
