import { useState } from 'react'
import { useChatLists } from '@renderer/queries/chats'
import { useCurrentProject } from '@renderer/queries/projects'
import { useChat } from '@renderer/stores/chat'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { RECENTS_SHOWN } from '../lib/constants'
import { recentChats, type RecentChat } from '../lib/recent-chats'

/** The sidebar's chats: the last opened project's, the one on screen, opening or deleting one. */
export function useRecentChats(): {
  chats: RecentChat[]
  hiddenCount: number
  showMore: () => void
  /** The project whose chats these are (the last one opened); null before any. */
  projectName: string | null
  isOpen: (r: RecentChat) => boolean
  /** Whether the AI is still writing a reply in this chat. */
  isWorking: (r: RecentChat) => boolean
  openChat: (r: RecentChat) => void
  deleteChat: (r: RecentChat) => void
} {
  const { page, go, chatHidden, toggleChat, setProjectPage } = useUi()
  // The last project opened: its chats stay listed on Projects, Home and Settings too.
  const project = useCurrentProject()
  const lists = useChatLists(project ? [project.id] : [])
  const currentProject = project?.id ?? null
  const open = useProjects((s) => s.open)
  const currentChat = useChat((s) => s.currentChat)
  const messages = useChat((s) => s.messages)
  const { openChat, deleteChat } = useChat()
  const [showAll, setShowAll] = useState(false)

  // Highlighted only while the project is on screen.
  const openId = page === 'project' && currentProject ? (currentChat[currentProject] ?? null) : null
  const all = recentChats(lists, openId)
  const shown = showAll ? all : all.slice(0, RECENTS_SHOWN)

  return {
    chats: shown,
    hiddenCount: all.length - shown.length,
    showMore: () => setShowAll(true),
    projectName: project?.name ?? null,
    isOpen: (r) => r.chat.id === openId,
    isWorking: (r) => {
      const last = messages[r.chat.id]?.at(-1)
      return last?.role === 'assistant' && last.status === 'working'
    },
    openChat: (r) => {
      // The chat is chosen first, so the project opens on it rather than its latest.
      void openChat(r.projectId, r.chat.id).then(() => {
        open(r.projectId)
        go('project')
        setProjectPage(null)
        if (chatHidden) toggleChat()
      })
    },
    deleteChat: (r) => void deleteChat(r.projectId, r.chat.id)
  }
}
