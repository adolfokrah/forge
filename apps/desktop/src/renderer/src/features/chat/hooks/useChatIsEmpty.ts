import { useChat } from '@renderer/stores/chat'

/** Whether the project's open chat has no messages yet (a new chat or a fresh project). */
export function useChatIsEmpty(projectId: string): boolean {
  return useChat((s) => {
    const id = s.currentChat[projectId]
    return !id || !(s.messages[id]?.length ?? 0)
  })
}
