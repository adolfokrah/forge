import { create } from 'zustand'
import { queryClient } from '@renderer/lib/query'
import { chatsKey, fetchChat, fetchChatList, setChatList } from '@renderer/queries/chats'
import type { AgentEvent, AttachmentInput, ChatSummary } from '@shared/models'
import type { ChatTarget, MessageOptions } from '@shared/ipc-types'
import { useUi } from './ui'
import { useProjectTabsStore } from './project-tabs'
import {
  applyEvent,
  forStorage,
  fromStorage,
  updateLastAssistant,
  type Message,
  type SentAttachment
} from '@renderer/lib/chat-messages'
import { newChatPrefs } from '@renderer/features/chat/lib/new-chat-prefs'

// The message shapes live in lib/chat-messages.ts; the chat UI imports them from here.
export type { AssistantMessage, Message, Part, SentAttachment } from '@renderer/lib/chat-messages'

// Live chat state: which chat is open and its messages as replies stream in. The chat list
// and saved chats are queries (queries/chats.ts).
interface ChatState {
  /** Open chat per project. */
  currentChat: Record<string, string>
  /** Messages per chat id. */
  messages: Record<string, Message[]>
  /** Goes up on each New chat, also when the empty chat open is reused: the chat box takes focus. */
  newChatCount: number
  loadProject: (projectId: string) => Promise<void>
  newChat: (projectId: string) => Promise<string | null>
  openChat: (projectId: string, chatId: string) => Promise<void>
  deleteChat: (projectId: string, chatId: string) => Promise<void>
  send: (
    projectId: string,
    text: string,
    modelId: string,
    attachments?: { inputs: AttachmentInput[]; shown: SentAttachment[] },
    options?: MessageOptions
  ) => Promise<void>
  cancel: (projectId: string) => void
}

/** The live chat: the open chat per project and its messages as replies stream in. */
export const useChat = create<ChatState>((set, get) => ({
  currentChat: {},
  messages: {},
  newChatCount: 0,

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
    const job = createChat(projectId)
      .then((id) => {
        useChat.setState((s) => ({ newChatCount: s.newChatCount + 1 }))
        return id
      })
      .finally(() => creating.delete(projectId))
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
          {
            role: 'assistant',
            parts: [],
            status: 'working',
            error: null,
            startedAt: Date.now(),
            model: modelId
          }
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
      ...options,
      inView: tabInView(projectId)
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

  // Stops the open chat's reply; other chats in the project keep working.
  cancel: (projectId) =>
    void window.forge.agents.cancel(projectId, get().currentChat[projectId] || undefined)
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
  const res = await window.forge.chats.create(projectId, newChatPrefs(projectId))
  if (!res.success) return null
  const { id, title, createdAt, updatedAt, model, prefs } = res.data
  setChatList(projectId, (list) => [{ id, title, createdAt, updatedAt, model, prefs }, ...list])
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
        messages[chatId] = updateLastAssistant(messages[chatId] ?? [], (m) =>
          event.type === 'done'
            ? { ...applyEvent(m, event), finishedAt: Date.now() }
            : applyEvent(m, event)
        )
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

/** The tab on screen in the project's pane, as the AI is told (its cards are for the others). */
function tabInView(projectId: string): ChatTarget | null {
  if (useUi.getState().paneHidden) return null
  const tab = useProjectTabsStore.getState().byProject[projectId]?.tab
  return tab === 'preview' ? 'site' : tab === 'artifacts' || tab === 'motion' ? tab : null
}
