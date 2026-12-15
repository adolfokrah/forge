import { useQueries, useQuery } from '@tanstack/react-query'
import type { Chat, ChatSummary } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

// Saved chats. The open chat's live messages (streaming replies, permission cards) are in
// stores/chat.ts, which seeds them from here.

export const chatsKey = (projectId: string) => ['chats', projectId] as const
export const chatKey = (projectId: string, chatId: string) => ['chat', projectId, chatId] as const

const listChats = (projectId: string): Promise<ChatSummary[]> =>
  unwrap(window.forge.chats.list(projectId))

/** A project's chats, newest first. */
export function useChatList(projectId: string): ChatSummary[] {
  const q = useQuery({ queryKey: chatsKey(projectId), queryFn: () => listChats(projectId) })
  return q.data ?? NO_CHATS
}

const NO_CHATS: ChatSummary[] = []

/** Several projects' chats at once (the sidebar's Recents), each with its project. */
export function useChatLists(projectIds: string[]): { projectId: string; chats: ChatSummary[] }[] {
  return useQueries({
    queries: projectIds.map((id) => ({ queryKey: chatsKey(id), queryFn: () => listChats(id) })),
    combine: (results) =>
      results.map((r, i) => ({ projectId: projectIds[i], chats: r.data ?? NO_CHATS }))
  })
}

export function fetchChatList(projectId: string): Promise<ChatSummary[]> {
  return queryClient.fetchQuery({
    queryKey: chatsKey(projectId),
    queryFn: () => listChats(projectId)
  })
}

/** A saved chat with its messages. */
export function fetchChat(projectId: string, chatId: string): Promise<Chat> {
  return queryClient.fetchQuery({
    queryKey: chatKey(projectId, chatId),
    queryFn: () => unwrap(window.forge.chats.get(projectId, chatId)),
    // The live store is the source of truth once a chat is open; this is only its first load.
    staleTime: Infinity
  })
}

/** Updates the cached chat list (new chat, saved chat moved to the top, deleted chat). */
export function setChatList(projectId: string, fn: (list: ChatSummary[]) => ChatSummary[]): void {
  queryClient.setQueryData<ChatSummary[]>(chatsKey(projectId), (list) => fn(list ?? []))
}
