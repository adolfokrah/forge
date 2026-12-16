import { useEffect } from 'react'
import { showChat } from '@renderer/features/chat/lib/show-chat'

/** A clicked "done" or "needs you" notification opens the chat it's about. */
export function useNotificationClicks(): void {
  useEffect(
    () => window.forge.app.onOpenChat(({ projectId, chatId }) => void showChat(projectId, chatId)),
    []
  )
}
