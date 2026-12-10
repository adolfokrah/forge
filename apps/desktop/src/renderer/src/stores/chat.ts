import { create } from 'zustand'
import { queryClient } from '@renderer/lib/query'
import { chatsKey, fetchChat, fetchChatList, setChatList } from '@renderer/queries/chats'
import type {
  AgentEvent,
  AgentPrompt,
  AgentStep,
  AttachmentInput,
  ChatSummary,
  Effort,
  PromptAnswer,
  TodoItem
} from '@shared/models'

/** How an attachment shows in the sent message. */
export type SentAttachment =
  { kind: 'file'; name: string; preview: string | null } | { kind: 'link'; url: string }

export type Part =
  | { kind: 'text'; text: string }
  | { kind: 'steps'; steps: AgentStep[] }
  | { kind: 'thinking'; text: string }
  | { kind: 'todos'; items: TodoItem[] }
  /** A question, permission request or plan; `answer` is set once handled. */
  | { kind: 'prompt'; prompt: AgentPrompt; answer?: PromptAnswer | null }

export type AssistantMessage = {
  role: 'assistant'
  parts: Part[]
  status: 'working' | 'done' | 'failed'
  error: string | null
  /** No word from the AI for a while; it may still be working. */
  quiet?: boolean
}

export type Message =
  { role: 'user'; text: string; attachments: SentAttachment[] } | AssistantMessage

// Live chat state: which chat is open and its messages as replies stream in. The chat list
// and saved chats are queries (queries/chats.ts).
interface ChatState {
  /** Open chat per project. */
  currentChat: Record<string, string>
  /** Messages per chat id. */
  messages: Record<string, Message[]>
  loadProject: (projectId: string) => Promise<void>
  newChat: (projectId: string) => Promise<string | null>
  openChat: (projectId: string, chatId: string) => Promise<void>
  deleteChat: (projectId: string, chatId: string) => Promise<void>
  send: (
    projectId: string,
    text: string,
    modelId: string,
    attachments?: { inputs: AttachmentInput[]; shown: SentAttachment[] },
    options?: { effort?: Effort; planFirst?: boolean; target?: 'site' | 'artifacts' }
  ) => Promise<void>
  cancel: (projectId: string) => void
}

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
    case 'quiet':
      return { ...msg, quiet: e.quiet }
    case 'done':
      return {
        ...msg,
        quiet: false,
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

function updateLastAssistant(list: Message[], fn: (m: AssistantMessage) => Message): Message[] {
  const i = list.length - 1
  const last = list[i]
  if (last?.role !== 'assistant') return list
  return [...list.slice(0, i), fn(last)]
}

export const useChat = create<ChatState>((set, get) => ({
  currentChat: {},
  messages: {},

  // Opening a project can ask for its chats from several places at once (the chat
  // pane, the GitHub setup message); they share one load so only one chat is made.
  loadProject: (projectId) => {
    const running = loads.get(projectId)
    if (running) return running
    const job = loadChats(projectId).finally(() => loads.delete(projectId))
    loads.set(projectId, job)
    return job
  },

  newChat: (projectId) => {
    const running = creating.get(projectId)
    if (running) return running
    const job = createChat(projectId).finally(() => creating.delete(projectId))
    creating.set(projectId, job)
    return job
  },

  openChat: async (projectId, chatId) => {
    if (!get().messages[chatId]) {
      const chat = await fetchChat(projectId, chatId).catch(() => null)
      if (!chat) return
      set((s) => ({
        messages: { ...s.messages, [chatId]: fromStorage(chat.messages as Message[]) }
      }))
    }
    set((s) => ({ currentChat: { ...s.currentChat, [projectId]: chatId } }))
  },

  deleteChat: async (projectId, chatId) => {
    const res = await window.forge.chats.delete(projectId, chatId)
    if (!res.success) return
    setChatList(projectId, (list) => list.filter((c) => c.id !== chatId))
    const remaining = queryClient.getQueryData<ChatSummary[]>(chatsKey(projectId)) ?? []
    if (get().currentChat[projectId] === chatId) {
      set((s) => ({ currentChat: { ...s.currentChat, [projectId]: '' } }))
      if (remaining[0]) await get().openChat(projectId, remaining[0].id)
      else await get().newChat(projectId)
    }
  },

  send: async (projectId, text, modelId, attachments, options) => {
    const chatId = get().currentChat[projectId] || (await get().newChat(projectId))
    if (!chatId) return
    set((s) => ({
      messages: {
        ...s.messages,
        [chatId]: [
          ...(s.messages[chatId] ?? []),
          { role: 'user', text, attachments: attachments?.shown ?? [] },
          { role: 'assistant', parts: [], status: 'working', error: null }
        ]
      }
    }))
    void persist(projectId, chatId)
    const res = await window.forge.agents.send({
      projectId,
      chatId,
      text,
      modelId,
      attachments: attachments?.inputs ?? [],
      ...options
    })
    if (!res.success) {
      set((s) => ({
        messages: {
          ...s.messages,
          [chatId]: updateLastAssistant(s.messages[chatId] ?? [], (m) => ({
            ...m,
            status: 'failed',
            error: res.error.message
          }))
        }
      }))
      void persist(projectId, chatId)
    }
  },

  cancel: (projectId) => void window.forge.agents.cancel(projectId)
}))

const loads = new Map<string, Promise<void>>()
const creating = new Map<string, Promise<string | null>>()

async function loadChats(projectId: string): Promise<void> {
  const { getState: get } = useChat
  const chats = await fetchChatList(projectId).catch(() => null)
  if (!chats || get().currentChat[projectId]) return
  // Reopen the latest chat, or start the first one.
  const latest = chats[0]
  if (latest) await get().openChat(projectId, latest.id)
  else await get().newChat(projectId)
}

async function createChat(projectId: string): Promise<string | null> {
  const { getState: get, setState: set } = useChat

  // An empty open chat is reused instead of piling up blank chats.
  const open = get().currentChat[projectId]
  if (open && !(get().messages[open] ?? []).length) return open
  const res = await window.forge.chats.create(projectId)
  if (!res.success) return null
  const { id, title, createdAt, updatedAt } = res.data
  setChatList(projectId, (list) => [{ id, title, createdAt, updatedAt }, ...list])
  set((s) => ({
    currentChat: { ...s.currentChat, [projectId]: id },
    messages: { ...s.messages, [id]: [] }
  }))
  return id
}

/** Saves a chat to SQLite (through main) and moves it to the top of the list. */
async function persist(projectId: string, chatId: string): Promise<void> {
  const messages = forStorage(useChat.getState().messages[chatId] ?? [])
  const res = await window.forge.chats.saveMessages(projectId, chatId, messages)
  if (!res.success) return
  setChatList(projectId, (list) => [res.data, ...list.filter((c) => c.id !== chatId)])
}

/**
 * Streams agent events into the right chat and saves it when a reply finishes. Events
 * are applied together once per frame: a reply arrives a few words at a time, and
 * redrawing the chat for every one of them made typing lag.
 */
export function subscribeChatEvents(): () => void {
  let waiting: { projectId: string; chatId: string; event: AgentEvent }[] = []
  let frame = 0
  const flush = (): void => {
    frame = 0
    const batch = waiting
    waiting = []
    if (!batch.length) return
    useChat.setState((s) => {
      const messages = { ...s.messages }
      for (const { chatId, event } of batch)
        messages[chatId] = updateLastAssistant(messages[chatId] ?? [], (m) => applyEvent(m, event))
      return { messages }
    })
    for (const { projectId, chatId, event } of batch)
      if (event.type === 'done') void persist(projectId, chatId)
  }
  const stop = window.forge.agents.onEvent((e) => {
    waiting.push(e)
    // A finished reply is applied at once (it saves the chat); the rest wait a frame.
    if (e.event.type === 'done') flush()
    else frame ||= requestAnimationFrame(flush)
  })
  return () => {
    stop()
    if (frame) cancelAnimationFrame(frame)
    flush()
  }
}
