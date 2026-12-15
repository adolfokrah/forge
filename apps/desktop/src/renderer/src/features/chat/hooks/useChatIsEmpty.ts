import { useChatList } from '@renderer/queries/chats'
import { useChat } from '@renderer/stores/chat'

/**
 * Whether the project is still blank: its open chat has no messages and it has no other
 * chats. A new chat in a project with history keeps the chat box at the bottom.
 */
export function useChatIsEmpty(projectId: string): boolean {
  const chats = useChatList(projectId)
  const openEmpty = useChat((s) => {
    const id = s.currentChat[projectId]
    return !id || !(s.messages[id]?.length ?? 0)
  })
  return openEmpty && chats.length <= 1
}
