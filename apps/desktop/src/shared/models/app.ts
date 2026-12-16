import type { PermissionLevel } from './projects'

// Forge itself: app info, settings, build tools and updates.

export interface AppInfo {
  name: string
  version: string
  platform: NodeJS.Platform
}

export type ToolId = 'git' | 'node'

/** A build tool Forge needs on this Mac. */
export interface ToolStatus {
  id: ToolId
  installed: boolean
  version: string | null
  /** Installed and new enough. */
  ok: boolean
  /** Plain-words problem, e.g. "Version 16 is too old". */
  note: string | null
}

export type Installable = ToolId | 'claude' | 'codex' | 'deepseek' | 'antigravity'

export interface SetupProgress {
  target: Installable | 'claude-login' | 'codex-login' | 'deepseek-login' | 'antigravity-login'
  state: 'running' | 'done' | 'failed' | 'waiting'
  /** 0 to 100 when known. */
  percent: number | null
  message: string
}

/** Forge's own updates (packaged app only). */
export type UpdateStatus =
  | { state: 'idle' }
  | { state: 'checking' }
  | { state: 'current'; version: string }
  | { state: 'downloading'; version: string; percent: number }
  | { state: 'ready'; version: string }
  /** A Linux .deb install: it can't update itself, so the person downloads it. */
  | { state: 'manual'; version: string; url: string }
  /** Installed from the Microsoft Store: the Store keeps it up to date. */
  | { state: 'store'; version: string }

/** Forge-wide settings (the Settings screen). The first four are defaults for new projects. */
export interface AppSettings {
  /** How much Forge does before asking, for new projects. */
  defaultPermissions: PermissionLevel
  /** "Upload automatically" to GitHub, for new projects. */
  autoBackup: boolean
  /** New GitHub copies start private. */
  newReposPrivate: boolean
  /** Text size in the Code tab. */
  codeFontSize: number
  /** Save a version after every AI reply. Off: the person saves from History. */
  saveVersions: boolean
  /** Start a project's preview as soon as it opens. Off: it waits for a Start button. */
  autoStartPreview: boolean
  /** Send one anonymous heartbeat a day (install id, version, OS, AI set up). */
  usageStats: boolean
  /** A desktop notification when a chat finishes while the person isn't looking at it. */
  notifyWhenDone: boolean
}
