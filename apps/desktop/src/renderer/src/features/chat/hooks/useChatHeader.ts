import { useChatList } from '@renderer/queries/chats'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'

/** The chat column's header: the open chat's title, its menu (new, delete), hiding the chat, and showing the panel. */
export function useChatHeader(projectId: string): {
  title: string
  hideChat: () => void
  /** The pane is hidden and the chat takes the whole width. */
  wide: boolean
  showPane: () => void
  newChat: () => void
  deleteChat: () => void
  canDelete: boolean
} {
  const chats = useChatList(projectId)
  const current = useChat((s) => s.currentChat[projectId])
  const hasMessages = useChat((s) => (s.messages[current ?? '']?.length ?? 0) > 0)
  const toggleChat = useUi((s) => s.toggleChat)
  const wide = useUi((s) => s.paneHidden)
  const togglePane = useUi((s) => s.togglePane)
  return {
    title: chats.find((c) => c.id === current)?.title ?? 'New chat',
    hideChat: toggleChat,
    wide,
    showPane: togglePane,
    newChat: () => void useChat.getState().newChat(projectId),
    deleteChat: () => {
      if (current) void useChat.getState().deleteChat(projectId, current)
    },
    canDelete: !!current && hasMessages
  }
}
