import { useChat } from '@renderer/stores/chat'

/** Whether the AI's reply in the project's current chat is still being written. */
export function useAiWorking(projectId: string): boolean {
  return useChat((s) => {
    const last = (s.messages[s.currentChat[projectId]] ?? []).at(-1)
    return last?.role === 'assistant' && last.status === 'working'
  })
}
