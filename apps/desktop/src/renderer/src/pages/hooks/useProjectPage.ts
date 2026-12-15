import { useEffect, useRef } from 'react'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'
import type { ProjectPage } from '../lib/project-tabs'

/**
 * The project's full page (Connectors or Neon, opened from the sidebar), shown in place of
 * the chat and the pane. Opening a chat (or starting one) goes back to them.
 */
export function useProjectPage(projectId: string): { page: ProjectPage | null } {
  const page = useUi((s) => s.projectPage)
  const setProjectPage = useUi((s) => s.setProjectPage)
  const chatId = useChat((s) => s.currentChat[projectId])
  const lastChat = useRef(chatId)
  useEffect(() => {
    if (lastChat.current === chatId) return
    lastChat.current = chatId
    setProjectPage(null)
  }, [chatId, setProjectPage])
  return { page }
}
