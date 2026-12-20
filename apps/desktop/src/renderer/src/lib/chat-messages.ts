import type {
  AgentEvent,
  AgentPrompt,
  AgentStep,
  BackgroundTask,
  GeneratedMedia,
  PromptAnswer,
  TodoItem
} from '@shared/models'

// The chat's messages and how a streaming reply builds up. Pure, so it's easy to test;
// the live state is in stores/chat.ts.

/** How an attachment shows in the sent message. */
export type SentAttachment =
  | { kind: 'file'; name: string; preview: string | null }
  | { kind: 'link'; url: string }
  /** A frame or element picked in Design or the preview, a layer in Motion, or a marked-up preview: shown as a chip with its small picture; `meta` is its small line ("From Design"). */
  | {
      kind: 'pick'
      name: string
      meta: string
      preview: string | null
      from: 'frame' | 'element' | 'motion' | 'drawing'
    }

export type Part =
  | { kind: 'text'; text: string }
  | { kind: 'steps'; steps: AgentStep[] }
  | { kind: 'thinking'; text: string }
  | { kind: 'todos'; items: TodoItem[] }
  /** Images and videos the AI saved in .forge/generated, side by side. */
  | { kind: 'media'; items: GeneratedMedia[] }
  /** A question, permission request or plan; `answer` is set once handled. */
  | { kind: 'prompt'; prompt: AgentPrompt; answer?: PromptAnswer | null }

export type AssistantMessage = {
  role: 'assistant'
  parts: Part[]
  status: 'working' | 'done' | 'failed'
  error: string | null
  /** No word from the AI for a while; it may still be working. */
  quiet?: boolean
  /** Work the AI left running; the reply waits for it to end. */
  background?: BackgroundTask[]
  /** The model that wrote it (its id), for the "Switched to …" line when the next reply uses another. */
  model?: string
  /** When the message was sent and when the reply finished (ms), for the working line and "5m ago". */
  startedAt?: number
  finishedAt?: number
}

export type Message =
  { role: 'user'; text: string; attachments: SentAttachment[] } | AssistantMessage

/** Applies one agent event to the assistant message being written. Pure, for testing. */
export function applyEvent(msg: AssistantMessage, e: AgentEvent): AssistantMessage {
  const parts = [...msg.parts]
  const last = parts[parts.length - 1]
  switch (e.type) {
    case 'text':
      if (last?.kind === 'text')
        parts[parts.length - 1] = { kind: 'text', text: last.text + e.delta }
      else parts.push({ kind: 'text', text: e.delta })
      return { ...msg, parts }
    case 'step-start':
      // The same step again says more about it (its command): updated where it is.
      if (parts.some((p) => p.kind === 'steps' && p.steps.some((s) => s.id === e.step.id)))
        return {
          ...msg,
          parts: parts.map((p) =>
            p.kind === 'steps'
              ? {
                  kind: 'steps',
                  steps: p.steps.map((s) =>
                    s.id === e.step.id ? { ...s, label: e.step.label, detail: e.step.detail } : s
                  )
                }
              : p
          )
        }
      if (last?.kind === 'steps')
        parts[parts.length - 1] = { kind: 'steps', steps: [...last.steps, e.step] }
      else parts.push({ kind: 'steps', steps: [e.step] })
      return { ...msg, parts }
    case 'step-end':
      return {
        ...msg,
        parts: parts.map((p) =>
          p.kind === 'steps' && p.steps.some((s) => s.id === e.id)
            ? {
                kind: 'steps',
                steps: p.steps.map((s) =>
                  s.id === e.id ? { ...s, state: e.ok ? 'done' : 'failed' } : s
                )
              }
            : p
        )
      }
    case 'step-output':
      return {
        ...msg,
        parts: parts.map((p) =>
          p.kind === 'steps' && p.steps.some((s) => s.id === e.id)
            ? {
                kind: 'steps',
                steps: p.steps.map((s) => (s.id === e.id ? { ...s, output: e.text } : s))
              }
            : p
        )
      }
    case 'thinking':
      if (last?.kind === 'thinking')
        parts[parts.length - 1] = { kind: 'thinking', text: last.text + e.delta }
      else parts.push({ kind: 'thinking', text: e.delta })
      return { ...msg, parts }
    case 'todos': {
      // One live list per reply: update it where it first appeared.
      const i = parts.findIndex((p) => p.kind === 'todos')
      if (i >= 0) parts[i] = { kind: 'todos', items: e.items }
      else parts.push({ kind: 'todos', items: e.items })
      return { ...msg, parts }
    }
    case 'prompt':
      parts.push({ kind: 'prompt', prompt: e.prompt })
      return { ...msg, parts }
    case 'prompt-resolved':
      return {
        ...msg,
        parts: parts.map((p) =>
          p.kind === 'prompt' && p.prompt.id === e.id ? { ...p, answer: e.answer } : p
        )
      }
    case 'media':
      if (last?.kind === 'media')
        parts[parts.length - 1] = { kind: 'media', items: [...last.items, e.media] }
      else parts.push({ kind: 'media', items: [e.media] })
      return { ...msg, parts }
    case 'quiet':
      return { ...msg, quiet: e.quiet }
    case 'background':
      return { ...msg, background: e.tasks.length ? e.tasks : undefined }
    case 'done':
      return {
        ...msg,
        quiet: false,
        background: undefined,
        status: e.ok ? 'done' : 'failed',
        error: e.ok ? null : e.message,
        // Anything still waiting can no longer be answered.
        parts: parts.map((p) =>
          p.kind === 'prompt' && p.answer === undefined ? { ...p, answer: null } : p
        )
      }
    default:
      return msg
  }
}

/** What gets saved. Thumbnails are small data URLs, so they are kept with the message. */
export function forStorage(messages: Message[]): Message[] {
  return messages
}

/** A reply that was still running when Forge last closed can't resume; say so. */
export function fromStorage(messages: Message[]): Message[] {
  return messages.map((m) =>
    m.role === 'assistant' && m.status === 'working'
      ? {
          ...m,
          status: 'failed',
          error: 'Stopped when Forge closed.',
          parts: m.parts.map((p) =>
            p.kind === 'prompt' && p.answer === undefined ? { ...p, answer: null } : p
          )
        }
      : m
  )
}

/** Replaces the last message with `fn(it)` when it is the AI's reply. */
export function updateLastAssistant(
  list: Message[],
  fn: (m: AssistantMessage) => Message
): Message[] {
  const i = list.length - 1
  const last = list[i]
  if (last?.role !== 'assistant') return list
  return [...list.slice(0, i), fn(last)]
}

/**
 * The replies written by a different model than the reply before them, by index, with
 * the model they switched to. The first reply, and replies saved before models were
 * recorded, never count as a switch.
 */
export function modelSwitches(messages: Message[]): Map<number, string> {
  const switches = new Map<number, string>()
  let previous: string | undefined
  messages.forEach((m, i) => {
    if (m.role !== 'assistant' || !m.model) return
    if (previous && m.model !== previous) switches.set(i, m.model)
    previous = m.model
  })
  return switches
}
