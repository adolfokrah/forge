import { useChatList } from '@renderer/queries/chats'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'

/** The chat column's header: the open chat's title, its menu (new, delete), and hiding the chat. */
export function useChatHeader(projectId: string): {
  title: string
  hideChat: () => void
  newChat: () => void
  deleteChat: () => void
  canDelete: boolean
} {
  const chats = useChatList(projectId)
  const current = useChat((s) => s.currentChat[projectId])
  const hasMessages = useChat((s) => (s.messages[current ?? '']?.length ?? 0) > 0)
  const toggleChat = useUi((s) => s.toggleChat)
  return {
    title: chats.find((c) => c.id === current)?.title ?? 'New chat',
    hideChat: toggleChat,
    newChat: () => void useChat.getState().newChat(projectId),
    deleteChat: () => {
      if (current) void useChat.getState().deleteChat(projectId, current)
    },
    canDelete: !!current && hasMessages
  }
}
