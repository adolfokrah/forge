import { useState } from 'react'
import type { ChatSummary } from '@shared/models'
import { useChatList } from '@renderer/queries/chats'
import { useAiWorking } from '@renderer/hooks/useAiWorking'
import { useChat } from '@renderer/stores/chat'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { CHATS_SHOWN } from '../lib/constants'

/** One project's chats in the sidebar: the latest few, the open one, and opening or deleting one. */
export function useProjectChats(
  projectId: string,
  isOpenProject: boolean
): {
  chats: ChatSummary[]
  hiddenCount: number
  showMore: () => void
  currentChat: string | undefined
  working: boolean
  openChat: (chatId: string) => void
  deleteChat: (chatId: string) => void
} {
  const all = useChatList(projectId)
  const [showAll, setShowAll] = useState(false)
  const current = useChat((s) => s.currentChat[projectId])
  const { openChat, deleteChat } = useChat()
  const working = useAiWorking(projectId)
  const open = useProjects((s) => s.open)
  const go = useUi((s) => s.go)
  const chatHidden = useUi((s) => s.chatHidden)
  const toggleChat = useUi((s) => s.toggleChat)
  const setProjectPage = useUi((s) => s.setProjectPage)
  const shown = showAll ? all : all.slice(0, CHATS_SHOWN)

  return {
    chats: shown,
    hiddenCount: all.length - shown.length,
    showMore: () => setShowAll(true),
    // Only the open project has a chat showing.
    currentChat: isOpenProject ? current : undefined,
    working,
    openChat: (chatId) => {
      // The chat is chosen first, so the project opens on it rather than its latest.
      void openChat(projectId, chatId).then(() => {
        open(projectId)
        go('project')
        // Back from Connectors or Neon to the chat, even if it was already the open one.
        setProjectPage(null)
        if (chatHidden) toggleChat()
      })
    },
    deleteChat: (chatId) => void deleteChat(projectId, chatId)
  }
}
