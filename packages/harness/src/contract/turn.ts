// One chat turn, as Forge hands it to a harness: everything the AI needs, already
// prepared. A harness never builds prompts, reads projects or talks to Forge's UI;
// it sends this to its AI and streams back what happens (see events.ts).

import type { AgentEvent, AgentPrompt, Effort, PermissionLevel, PromptAnswer } from './events'

/** A prompt as a harness raises it; Forge gives it its id. */
export type NewPrompt = AgentPrompt extends infer P
  ? P extends AgentPrompt
    ? Omit<P, 'id'>
    : never
  : never

/** Shows a prompt in chat; resolves with the answer, or null if the run stopped. */
export type AskUser = (prompt: NewPrompt) => { id: string; answer: Promise<PromptAnswer | null> }

/**
 * A remote MCP server the AI can call, and its key (empty when it needs none). Keys
 * never go on a command line or into the environment commands run in.
 */
export interface McpServer {
  name: string
  url: string
  token: string
  /** The variable a harness may pass the key in, kept out of the AI's commands. */
  envVar: string
  /** Send the key in this header as is, instead of `Authorization: Bearer <key>`. */
  header?: string
  /**
   * Give the AI these tools' full descriptions up front, never behind a tool search
   * (Forge's browser: the AI uses it every turn, and guessed arguments fail).
   */
  alwaysLoad?: boolean
  /** Its tools in plain words for the chat, by tool name ("make_image": "Made a picture"). */
  titles?: Record<string, string>
}

/** The tools and skills a turn gets on top of the harness's own. */
export interface TurnTools {
  /** Skill bundles laid out as Claude plugin folders (`.claude-plugin/`, `skills/`). */
  pluginDirs: string[]
  /** The same skills as plain folders of `<name>/SKILL.md`. */
  skillRoots: string[]
  mcp: McpServer[]
  /** MCP tools that run without asking (read-only ones), as `mcp__<server>__<tool>`. */
  alwaysTools: string[]
}

/** A file the AI is writing, while it's being written (for live previews). */
export interface FileDraft {
  /** The tool call's id. */
  id: string
  path: string
  /** The file's content so far (all of it when `done`). */
  content: string
  done: boolean
  /** An Edit to an existing file: only that it's being changed (no content). */
  edit?: boolean
}

/** What a harness streams: what the person sees, plus things only Forge uses. */
export type HarnessEvent =
  | AgentEvent
  /** A file being written, before it's saved (harnesses that can see writes as they're typed). */
  | { type: 'file-draft'; draft: FileDraft }
  /** An image the AI made and saved outside the project; Forge copies it in. */
  | { type: 'image-saved'; path: string }
  /** An image the AI made inside its reply (an image model's output); Forge saves and shows it. */
  | { type: 'image-made'; data: string; mimeType: string }

export interface Turn {
  /** The project folder: the AI works here. Always an absolute path. */
  cwd: string
  /** The person's message with Forge's notes, ready to send as is. */
  prompt: string
  /** Absolute paths of images attached to the message. */
  images: string[]
  /** The chat so far, for a fresh conversation (the person switched AIs). */
  recap: string | null
  /** What other AIs said since this one last replied, for a resumed conversation. */
  missed: string | null
  /** Forge's instructions for the whole conversation (system prompt). */
  instructions: string
  /** The model id from this harness's own model list. */
  model: string
  effort?: Effort
  /** The conversation to pick back up, from an earlier `session` event. */
  sessionId?: string
  /** Plan first: show a plan for approval before changing anything. */
  planFirst?: boolean
  permissions: PermissionLevel
  tools: TurnTools
  /** Forge's own skills, as a Claude plugin folder (its `skills/` holds plain skill folders). */
  forgePluginDir: string
  /** The person's other projects: commands the AI runs must not reach them. */
  otherProjects: string[]
  ask: AskUser
  onEvent: (event: HarnessEvent) => void
}

/** A running turn. `done` settles after the last event (always a `done` event). */
export interface Run {
  done: Promise<void>
  cancel: () => void
  /**
   * The person changed the permission level while the reply runs: follow it from the next
   * action on. Forge already answers waiting cards when they switch to `skip`.
   */
  setPermissions?: (level: PermissionLevel) => void
}
