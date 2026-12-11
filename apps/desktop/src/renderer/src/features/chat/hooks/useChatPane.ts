import { useEffect } from 'react'
import { useChat } from '@renderer/stores/chat'

/** Loads the project's chats, and says whether a reply is still going (no new chat then). */
export function useChatPane(projectId: string): {
  newChat: (projectId: string) => Promise<string | null>
  working: boolean
} {
  const loadProject = useChat((s) => s.loadProject)
  const newChat = useChat((s) => s.newChat)
  const working = useChat((s) => {
    const list = s.messages[s.currentChat[projectId] ?? '']
    const last = list?.[list.length - 1]
    return last?.role === 'assistant' && last.status === 'working'
  })
  useEffect(() => {
    void loadProject(projectId)
  }, [projectId, loadProject])
  return { newChat, working }
}
