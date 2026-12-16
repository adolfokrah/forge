import { useEffect } from 'react'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'

/**
 * Loads the project's chats, says whether a reply is still going (no new chat then), and
 * whether the chat has the whole width (its column is then centred, like a chat app's).
 */
export function useChatPane(projectId: string): {
  newChat: (projectId: string) => Promise<string | null>
  working: boolean
  wide: boolean
} {
  const loadProject = useChat((s) => s.loadProject)
  const newChat = useChat((s) => s.newChat)
  const wide = useUi((s) => s.paneHidden)
  const working = useChat((s) => {
    const list = s.messages[s.currentChat[projectId] ?? '']
    const last = list?.[list.length - 1]
    return last?.role === 'assistant' && last.status === 'working'
  })
  useEffect(() => {
    void loadProject(projectId)
  }, [projectId, loadProject])
  return { newChat, working, wide }
}
