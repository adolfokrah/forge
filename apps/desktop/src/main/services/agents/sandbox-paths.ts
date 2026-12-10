import { homedir } from 'os'
import { isAbsolute, join, relative } from 'path'

// What commands the AI runs may read and write in "Always ask" and "Auto", shared by
// Codex's permission profiles (codex/permissions.ts) and Claude's sandbox
// (claude/sandbox.ts). The project is writable and the rest of the disk readable for
// tools (Node, Homebrew, git, package caches), but keys, logins, browser and app data,
// personal folders, shell history and the person's other Forge projects are shut out.
//
// Deny-list, not allow-list: tools like Node look at every folder above the project
// (lstat ~, ~/Documents…), so a blocked folder that holds the project (or Forge's own
// skills) is left out of the list. Paths that don't exist on a platform are skipped.

/** Never readable by commands. Home-relative; Codex expands ~ on every platform. */
export const DENY = [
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
export const READ = [
  '~/.config/git',
  '~/.config/pnpm',
  '~/Library/Application Support/fnm',
  '~/AppData/Roaming/npm',
  '~/AppData/Roaming/fnm',
  '~/AppData/Roaming/nvm'
]

/** Package caches installs write to (when building, never while planning). */
export const CACHES = [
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

const expand = (p: string, home: string): string =>
  p === '~' ? home : p.startsWith('~/') ? join(home, p.slice(2)) : p

const inside = (folder: string, path: string): boolean => {
  const up = relative(folder, path)
  return up === '' || (!up.startsWith('..') && !isAbsolute(up))
}

/**
 * The folders to block for a project in `cwd`: DENY and the other projects, minus any
 * that hold the project or one of `keep` (Forge's skills). Home-relative entries stay
 * as `~/…`. Exported for tests.
 */
export function blockedFor(
  cwd: string,
  otherProjects: string[],
  keep: string[] = [],
  home = homedir()
): string[] {
  const needed = [cwd, ...keep]
  return [...DENY, ...otherProjects].filter((p) => !needed.some((n) => inside(expand(p, home), n)))
}
