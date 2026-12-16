import { useEffect } from 'react'
import { useChat } from '@renderer/stores/chat'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'

/** Tells main which chat is on screen, so a chat that finishes only notifies when it isn't. */
export function useChatOnScreen(): void {
  const page = useUi((s) => s.page)
  const chatHidden = useUi((s) => s.chatHidden)
  const projectId = useProjects((s) => s.currentId)
  const chatId = useChat((s) => (projectId ? s.currentChat[projectId] : undefined))
  const onScreen = page === 'project' && !chatHidden && chatId ? chatId : null
  useEffect(() => {
    void window.forge.app.chatOnScreen(onScreen)
  }, [onScreen])
}
