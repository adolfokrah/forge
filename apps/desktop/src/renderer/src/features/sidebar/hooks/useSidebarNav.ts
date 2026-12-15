import type { Project } from '@shared/models'
import { useCurrentProject } from '@renderer/queries/projects'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'

/**
 * The sidebar's top: search, New chat, and the open project's Artifacts (a pane tab) and
 * Connectors (a full page, shown as the current row while open).
 */
export function useSidebarNav(): {
  project: Project | undefined
  newChat: () => void
  openArtifacts: () => void
  openConnectors: () => void
  connectorsOpen: boolean
  openSearch: () => void
} {
  const project = useCurrentProject()
  const {
    page,
    projectPage,
    go,
    showTab,
    openConnectors,
    setPalette,
    chatHidden,
    toggleChat,
    setProjectPage
  } = useUi()
  const startChat = useChat((s) => s.newChat)

  // Outside a project there is nothing to chat in yet: Home starts a project.
  const newChat = (): void => {
    if (!project) return go('home')
    go('project')
    setProjectPage(null)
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
    connectorsOpen: page === 'project' && projectPage === 'connectors',
    openSearch: () => setPalette(true)
  }
}
