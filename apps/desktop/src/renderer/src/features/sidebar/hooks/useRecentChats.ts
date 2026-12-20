import { useState } from 'react'
import { useChatLists } from '@renderer/queries/chats'
import { useModelOptions } from '@renderer/queries/models'
import { useCurrentProject } from '@renderer/queries/projects'
import { useChat } from '@renderer/stores/chat'
import { showChat } from '@renderer/features/chat/lib/show-chat'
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
  projectId: string | null
  isOpen: (r: RecentChat) => boolean
  /** The AI that wrote the chat's latest reply, for its tile; null before a reply. */
  agentOf: (r: RecentChat) => string | null
  /** The name of the model that wrote the chat's latest reply; null before a reply. */
  modelOf: (r: RecentChat) => string | null
  /** Whether the AI is still writing a reply in this chat. */
  isWorking: (r: RecentChat) => boolean
  openChat: (r: RecentChat) => void
  deleteChat: (r: RecentChat) => void
} {
  const page = useUi((s) => s.page)
  // The last project opened: its chats stay listed on Projects, Home and Settings too.
  const project = useCurrentProject()
  const lists = useChatLists(project ? [project.id] : [])
  const currentProject = project?.id ?? null
  const currentChat = useChat((s) => s.currentChat)
  const messages = useChat((s) => s.messages)
  const deleteChat = useChat((s) => s.deleteChat)
  const [showAll, setShowAll] = useState(false)
  const { options } = useModelOptions()

  // Highlighted only while the project is on screen.
  const openId = page === 'project' && currentProject ? (currentChat[currentProject] ?? null) : null
  const all = recentChats(lists, openId)
  const shown = showAll ? all : all.slice(0, RECENTS_SHOWN)

  return {
    chats: shown,
    hiddenCount: all.length - shown.length,
    showMore: () => setShowAll(true),
    projectName: project?.name ?? null,
    projectId: project?.id ?? null,
    isOpen: (r) => r.chat.id === openId,
    agentOf: (r) => options?.find((m) => m.id === r.chat.model)?.agent ?? null,
    modelOf: (r) =>
      r.chat.model ? (options?.find((m) => m.id === r.chat.model)?.label ?? r.chat.model) : null,
    isWorking: (r) => {
      const last = messages[r.chat.id]?.at(-1)
      return last?.role === 'assistant' && last.status === 'working'
    },
    openChat: (r) => void showChat(r.projectId, r.chat.id),
    deleteChat: (r) => void deleteChat(r.projectId, r.chat.id)
  }
}
