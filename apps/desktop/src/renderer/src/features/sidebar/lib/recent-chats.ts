import type { ChatSummary } from '@shared/models'

/** A chat in the sidebar's Recents, with the project it belongs to. */
export interface RecentChat {
  projectId: string
  chat: ChatSummary
}

/**
 * Every project's chats as one list, newest first. Empty chats (never used) are left out,
 * except the open one, so a new chat shows as soon as it's started.
 */
export function recentChats(
  lists: { projectId: string; chats: ChatSummary[] }[],
  openChatId: string | null
): RecentChat[] {
  return lists
    .flatMap(({ projectId, chats }) => chats.map((chat) => ({ projectId, chat })))
    .filter(({ chat }) => chat.updatedAt !== chat.createdAt || chat.id === openChatId)
    .sort((a, b) => b.chat.updatedAt.localeCompare(a.chat.updatedAt))
}
