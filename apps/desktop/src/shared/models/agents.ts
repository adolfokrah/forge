// The AI programs and what passes between them and the chat: models, steps, prompts,
// attachments and plan usage.

import type { MotionPick } from './motion'

// The events and prompts a harness streams are part of the harness standard.
export type {
  AgentStep,
  TodoItem,
  AgentQuestion,
  AgentPrompt,
  PromptAnswer,
  Effort,
  AgentEvent,
  GeneratedMedia,
  BackgroundTask,
  HarnessInfo,
  HarnessMeta,
  ApiKeyInfo,
  ProviderOption
} from '@forge/harness'

/**
 * An AI helper's id: its harness's id (see services/agents/harnesses.ts). Open, so adding
 * a harness needs no change here. The four that ship: 'claude', 'codex', 'deepseek', 'antigravity'.
 */
export type AgentId = string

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
      /** The "Ready · …" line its harness words for it. */
      readyText?: string
      /** Listed first, but the default only when no other AI is ready (its harness's meta). */
      fallback?: boolean
    }

/** One entry in the model picker. Users pick a model; Forge routes it to the right CLI. */
export interface ModelOption {
  /** Value passed to the CLI (`claude --model`, Codex `model`). */
  id: string
  label: string
  family: string
  agent: AgentId
  available: boolean
  /** Why it can't be used yet, in plain words. */
  note: string | null
  /** Costs nothing to use (a "Free" tag in the picker). */
  free?: boolean
  /** Makes pictures (an image model): tagged "Images" in the picker. */
  images?: boolean
  /** Its maker, for an AI that runs many makers' models ("openai"). */
  maker?: string
  /** Its AI is a fallback: the first usable model only when no other AI has one. */
  fallback?: boolean
}

/** A slash command or skill the AI can run, for the composer's / menu. */
export interface SlashCommandInfo {
  name: string
  description: string
  source: 'forge' | 'project' | 'yours' | 'built-in'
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
      /** What the person typed about it in Annotate's note popover. */
      comment?: string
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
