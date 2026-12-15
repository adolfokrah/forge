import { useChatList } from '@renderer/queries/chats'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'

/** The chat column's header: the open chat's title, and hiding the chat. */
export function useChatHeader(projectId: string): { title: string; hideChat: () => void } {
  const chats = useChatList(projectId)
  const current = useChat((s) => s.currentChat[projectId])
  const toggleChat = useUi((s) => s.toggleChat)
  return { title: chats.find((c) => c.id === current)?.title ?? 'New chat', hideChat: toggleChat }
}
