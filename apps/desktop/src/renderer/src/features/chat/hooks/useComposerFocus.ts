import { useEffect, useRef } from 'react'
import { useChat } from '@renderer/stores/chat'

/**
 * The chat box, focused whenever a chat opens: a new one (New chat, ⌘L), another from the
 * sidebar, or the project's own when it opens. Type straight away, no click first.
 */
export function useComposerFocus(projectId: string): React.RefObject<HTMLTextAreaElement | null> {
  const ref = useRef<HTMLTextAreaElement>(null)
  const chatId = useChat((s) => s.currentChat[projectId])
  // A New chat that reuses the empty chat already open changes no chat id: count it too.
  const newChats = useChat((s) => s.newChatCount)
  useEffect(() => {
    ref.current?.focus()
  }, [projectId, chatId, newChats])
  return ref
}
