// The AI programs and what passes between them and the chat: models, steps, prompts,
// attachments and plan usage.

import type { MotionPick } from './motion'

export type AgentId = 'claude' | 'codex' | 'deepseek' | 'antigravity'

export type AgentStatus =
  | { id: AgentId; installed: false }
  | {
      id: AgentId
      installed: true
      path: string
      version: string | null
      /** null when the CLI gives no reliable answer (treat as unknown, not signed out) */
      loggedIn: boolean | null
      account: string | null
      plan: string | null
      /** Forge's own pinned copy rather than one installed on this computer (dev only). */
      managed?: boolean
      /** What it bills: the person's plan, an API key, or a cloud provider (Claude only). */
      billing?: 'plan' | 'api-key' | 'cloud'
      /** An API key was added in Forge (Claude: Keychain; Codex: Codex's own login). */
      apiKey?: boolean
    }

/** One entry in the model picker. Users pick a model; Forge routes it to the right CLI. */
export interface ModelOption {
  /** Value passed to the CLI (`claude --model`, Codex `model`). */
  id: string
  label: string
  family: 'claude' | 'gpt' | 'deepseek' | 'antigravity'
  agent: AgentId
  available: boolean
  /** Why it can't be used yet, in plain words. */
  note: string | null
}

/** One thing the agent does, already worded for non-developers. */
export interface AgentStep {
  id: string
  label: string
  /** File path or command, shown on hover. */
  detail: string | null
  state: 'running' | 'done' | 'failed'
  /** Lines added and removed, for file changes. */
  added?: number
  removed?: number
  /** First lines of the new code, shown only when the user opens the step. */
  preview?: string | null
  /** What the command printed (tail), shown when the user opens the step. */
  output?: string | null
}

export interface TodoItem {
  text: string
  status: 'pending' | 'in_progress' | 'completed'
}

export interface AgentQuestion {
  id: string
  header: string
  question: string
  options: { label: string; description: string }[]
  multi: boolean
}

/** Something the AI needs from the person before it can carry on. */
export type AgentPrompt =
  | { kind: 'question'; id: string; questions: AgentQuestion[] }
  | { kind: 'permission'; id: string; title: string; detail: string | null }
  | { kind: 'plan'; id: string; plan: string }

export type PromptAnswer =
  /** Question id to chosen option labels, or typed text. */
  | { kind: 'question'; answers: Record<string, string[]> }
  | { kind: 'permission'; decision: 'allow' | 'always' | 'deny' }
  | { kind: 'plan'; approve: boolean; feedback?: string }

/** A slash command or skill the AI can run, for the composer's / menu. */
export interface SlashCommandInfo {
  name: string
  description: string
  source: 'forge' | 'project' | 'yours' | 'built-in'
}

export type Effort = 'low' | 'medium' | 'high'

/** What every agent CLI's output is turned into. The UI never knows which CLI ran. */
export type AgentEvent =
  | { type: 'session'; sessionId: string }
  | { type: 'text'; delta: string }
  | { type: 'step-start'; step: AgentStep }
  | { type: 'step-end'; id: string; ok: boolean }
  | { type: 'thinking'; delta: string }
  | { type: 'todos'; items: TodoItem[] }
  | { type: 'step-output'; id: string; text: string }
  | { type: 'prompt'; prompt: AgentPrompt }
  | { type: 'prompt-resolved'; id: string; answer: PromptAnswer | null }
  | { type: 'done'; ok: boolean; message: string | null }
  /** The AI has said nothing for a while (true), or spoke again (false). */
  | { type: 'quiet'; quiet: boolean }
  /** An image, video or sound the AI saved in the project during the reply (agents/media). */
  | { type: 'media'; media: GeneratedMedia }

export interface GeneratedMedia {
  /** Project-relative path, e.g. `public/media/skyline.mp4`. */
  path: string
  kind: 'image' | 'video' | 'audio'
}

/** The file's media type as the browser reports it. Any kind of file can be attached. */
export type AttachmentMime = string

/** What the renderer sends with a message. Files travel as bytes; links as URLs. */
export type AttachmentInput =
  | { kind: 'file'; name: string; mime: AttachmentMime; data: Uint8Array }
  | { kind: 'link'; url: string }
  /** Screens from a Figma .fig file on this Mac (File > Save local copy). */
  | { kind: 'figma'; path: string; name: string; screens: { id: string; name: string }[] }
  /** An element picked on the live preview, with a screenshot of it. */
  | {
      kind: 'element'
      selector: string
      tag: string
      text: string
      html: string
      image: Uint8Array
      /** Picked in an Artifacts frame (its id) rather than on the live site. */
      frame?: string
      /** "Build this": the brief the AI follows (.forge/artifacts/briefs/…). */
      brief?: string
      /** Selected in the Motion editor rather than on the site. */
      motion?: MotionPick
    }

/** One usage window of a plan, e.g. Claude's 5-hour limit. */
export interface UsageWindow {
  label: string
  /** 0 to 100. */
  usedPercent: number
  /** ISO time the window resets, if known. */
  resetsAt: string | null
}

export interface AgentUsage {
  agent: AgentId
  windows: UsageWindow[]
  /** True when the plan refuses new work until a reset. */
  blocked: boolean
  /** When work is possible again, if blocked. */
  blockedUntil: string | null
  /** When these numbers were read. */
  checkedAt: string
  /** Prepaid balance, for an AI without plan windows (DeepSeek). */
  balance?: { amount: string; currency: string } | null
  /** Total spent so far, when the account reports it. */
  spent?: { amount: string; currency: string } | null
}

/** A screen in a Figma file, for picking what to build. */
export interface FigmaScreen {
  id: string
  name: string
  page: string
  width: number
  height: number
  /** What it looks like it is, for grouping the picker. */
  kind: 'website' | 'phone' | 'other' | 'component'
  /** Its first line of text, to tell unnamed frames ("Frame 258") apart. */
  hint: string | null
}
