import { useEffect, useRef, useState } from 'react'
import type { ChatSummary } from '@shared/models'
import { useChat } from '@renderer/stores/chat'
import { useChatList } from '@renderer/queries/chats'

/** The history menu: past chats, the open one, opening or deleting one, and closing the menu. */
export function useChatHistory(projectId: string): {
  chats: ChatSummary[]
  current: string | undefined
  openChat: (projectId: string, chatId: string) => Promise<void>
  deleteChat: (projectId: string, chatId: string) => Promise<void>
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  ref: React.RefObject<HTMLDivElement | null>
} {
  const chats = useChatList(projectId)
  const current = useChat((s) => s.currentChat[projectId])
  const { openChat, deleteChat } = useChat()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)
      )
        setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return { chats, current, openChat, deleteChat, open, setOpen, ref }
}
