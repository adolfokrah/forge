import type { MotionPick } from './motion'
import type { AgentId } from './agents'
import type { Effort, PermissionLevel } from '@forge/harness'

// Projects and what they hold: the preview, chats, files, versions and settings.

/**
 * What a project is for: a website or web app (the default), videos made in Motion, a phone
 * app, a desktop app (Electron, run in its own window), or designs (Home's "Design"), which
 * become a website or app once built.
 */
export type ProjectKind = 'web' | 'motion' | 'mobile' | 'desktop' | 'design'

export interface Project {
  id: string
  name: string
  path: string
  /**
   * A video project (Home's "Motion": no site to run, opens on Motion) or a mobile app
   * (Home's "Mobile app": Expo, previewed on the person's phone). Websites have none.
   */
  kind?: ProjectKind
  createdAt: string
  updatedAt: string
  /** Agent session per CLI, so chats continue across launches. */
  sessions: Partial<Record<AgentId, string>>
  /** Opened from GitHub and not set up yet: the AI works out how to start it. */
  needsSetup?: boolean
  /**
   * Fingerprint of what Forge last approved to run: .forge/start.json plus package.json's
   * scripts (see runFingerprint). A start file or script that came with a clone or a pull
   * doesn't match, so Forge won't run it unchecked. Older versions stored a hash of the
   * start file alone ('' for none); those are upgraded on first run.
   */
  approvedStart?: string
  /** 2 once approvedStart is a run fingerprint; older start-file hashes are upgraded once. */
  approvalVersion?: number
  /**
   * Files the AI changed in "Always ask" mode that run when the preview starts (scripts,
   * config files, .forge/). The preview waits until the person allows them.
   */
  pendingRun?: string[]
}

/** What a project runs: a website (the site's tab), a mobile app (its QR code page), or both. */
export interface ProjectApps {
  website: boolean
  phone: boolean
}

/** What the preview would run, shown on the card that asks the person to allow it. */
export interface RunApproval {
  /** Pass back unchanged to allow exactly what was shown. */
  fingerprint: string
  install: string | null
  start: string | null
  /** The mobile app's command, when the project runs one next to its website. */
  phone: string | null
  /** Other processes it runs while previewing, by Logs tab name. */
  also: Record<string, string>
  /** package.json scripts that run when installing and previewing. */
  scripts: Record<string, string>
  /** Files the AI changed that run when the preview starts. */
  files: string[]
}

export type PreviewStatus =
  | { state: 'stopped' }
  | { state: 'starting' }
  | {
      state: 'running'
      url: string
      /** Showing a server that was already running (not started by Forge); Forge can't see its output. */
      attached?: { port: number; pid: number }
    }
  | {
      state: 'failed'
      message: string
      /** The person can allow it on a card. */ approve?: boolean
    }

/** A chat in a project. Each chat is its own agent session. */
export interface ChatSummary {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  /** The model of the chat's latest reply (its AI's tile shows in the sidebar); null before one. */
  model: string | null
  /** How this chat runs its next message; each chat keeps its own. */
  prefs: ChatPrefs
}

/**
 * A chat's own choices: its model, how hard the AI thinks, and how much it asks. New chats
 * start from the last ones picked; an unset one follows that default (older chats).
 */
export interface ChatPrefs {
  model?: string
  effort?: Effort
  permissions?: PermissionLevel
}

export interface Chat extends ChatSummary {
  /** Agent session per CLI for this chat. */
  sessions: Partial<Record<AgentId, string>>
  /** Messages as the UI stores them. Main keeps them as opaque JSON. */
  messages: unknown[]
}

export interface FileNode {
  name: string
  /** Path relative to the project, with forward slashes. */
  path: string
  kind: 'file' | 'dir'
  children?: FileNode[]
}

/** One saved version of a project (a git commit). */
export interface Version {
  hash: string
  /** 1 is the first version. */
  number: number
  /** What the user asked for. */
  title: string
  /** The agent's plain-language summary of what changed, if any. */
  summary: string | null
  date: string
  current: boolean
}

export interface VersionFile {
  path: string
  /** Plain words, e.g. "the page layout". */
  label: string
  status: 'added' | 'changed' | 'removed'
  added: number
  removed: number
}

/** What the preview picker returns for the element the user clicked. */
export interface PickedElement {
  selector: string
  tag: string
  text: string
  html: string
  image: Uint8Array
  /** What the person typed about it in Annotate's note popover. */
  comment?: string
  /** Picked in an Artifacts frame (its id) rather than on the live site. */
  frame?: string
  /** "Build this": the brief the AI follows (.forge/artifacts/briefs/…). */
  brief?: string
  /** Selected in the Motion editor: the video, file and moment. */
  motion?: MotionPick
}

/** A secret or setting in the project's .env.local. */
export interface EnvVar {
  key: string
  value: string
}

/** A Claude Code skill stored in the project at .claude/skills/<slug>/SKILL.md. */
export interface Skill {
  slug: string
  name: string
  description: string
  body: string
}

export interface ProjectSettings {
  env: EnvVar[]
  skills: Skill[]
  /** Notes for the AI, from AGENTS.md (CLAUDE.md points to it). */
  notes: string
  permissions: PermissionLevel
}

/** How much the AI asks before acting (part of the harness standard). */
export type { PermissionLevel }

/** What the Code tab compares files with: the version before the latest AI reply, or the last saved version. */
export type ChangeBase = 'reply' | 'saved'

export interface FileChange {
  /** Relative to the project. */
  path: string
  status: 'added' | 'modified' | 'deleted'
}

export interface ProjectChanges {
  /** The commit compared with; null when there's nothing to compare (no git, no earlier version). */
  base: string | null
  files: FileChange[]
}
