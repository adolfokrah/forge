import type { Project } from '@shared/models'
import { useCurrentProject } from '@renderer/queries/projects'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'

/** The sidebar's top: search, New chat, and the open project's Artifacts and Connectors. */
export function useSidebarNav(): {
  project: Project | undefined
  newChat: () => void
  openArtifacts: () => void
  openConnectors: () => void
  openSearch: () => void
} {
  const project = useCurrentProject()
  const { go, showTab, openConnectors, setPalette, chatHidden, toggleChat } = useUi()
  const startChat = useChat((s) => s.newChat)

  // Outside a project there is nothing to chat in yet: Home starts a project.
  const newChat = (): void => {
    if (!project) return go('home')
    go('project')
    if (chatHidden) toggleChat()
    void startChat(project.id)
  }
  const openArtifacts = (): void => {
    if (!project) return
    go('project')
    showTab('artifacts')
  }
  const openProjectConnectors = (): void => {
    if (!project) return
    go('project')
    openConnectors()
  }

  return {
    project,
    newChat,
    openArtifacts,
    openConnectors: openProjectConnectors,
    openSearch: () => setPalette(true)
  }
}
