// What passes between a harness and Forge while a turn runs: the events a harness
// streams out, and the prompts (questions, permissions, plans) it asks the person.
// Every harness turns its own output into these; Forge's UI only ever sees them.

/**
 * How much the AI asks before acting: ask before running code or going online,
 * let a safety check approve routine actions, or never ask (dangerous).
 */
export type PermissionLevel = 'ask' | 'auto' | 'skip'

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
  /**
   * Work the AI left running on its own (a command, a helper agent): the reply waits for
   * it and goes on when it ends. Every change sends the whole list; [] when nothing runs.
   */
  | { type: 'background'; tasks: BackgroundTask[] }
  | { type: 'done'; ok: boolean; message: string | null }
  /** The AI has said nothing for a while (true), or spoke again (false). */
  | { type: 'quiet'; quiet: boolean }
  /** An image, video or sound the AI saved in the project during the reply (agents/media). */
  | { type: 'media'; media: GeneratedMedia }

/** One piece of work running in the background, worded for non-developers. */
export interface BackgroundTask {
  id: string
  label: string
}

export interface GeneratedMedia {
  /** Project-relative path, e.g. `public/media/skyline.mp4`. */
  path: string
  kind: 'image' | 'video' | 'audio'
}
