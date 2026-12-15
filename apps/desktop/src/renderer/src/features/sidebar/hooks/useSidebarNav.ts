import type { Project } from '@shared/models'
import { useCurrentProject } from '@renderer/queries/projects'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'

/**
 * The sidebar's top: search, New chat (in the last opened project; before any, a new
 * project starts), Projects (its own page), and that project's Connectors (a full page, shown
 * as the current row while open). Artifacts and Motion open from the pane's "+".
 */
export function useSidebarNav(): {
  project: Project | undefined
  newChat: () => void
  openConnectors: () => void
  connectorsOpen: boolean
  openProjects: () => void
  projectsOpen: boolean
  openSearch: () => void
} {
  const current = useCurrentProject()
  const {
    page,
    projectPage,
    go,
    openConnectors,
    setPalette,
    chatHidden,
    toggleChat,
    setProjectPage,
    startNewProject
  } = useUi()
  const startChat = useChat((s) => s.newChat)
  // The last project opened: its tools stay in the menu on Projects, Home and Settings,
  // like its chats below them.
  const project = current

  // Before any project there is nothing to chat in yet: a new project starts, with the
  // choice of where its files go first.
  const newChat = (): void => {
    if (!project) return startNewProject()
    go('project')
    setProjectPage(null)
    if (chatHidden) toggleChat()
    void startChat(project.id)
  }
  const openProjectConnectors = (): void => {
    if (!project) return
    go('project')
    openConnectors()
  }

  return {
    project,
    newChat,
    openConnectors: openProjectConnectors,
    connectorsOpen: page === 'project' && projectPage === 'connectors',
    openProjects: () => go('projects'),
    projectsOpen: page === 'projects',
    openSearch: () => setPalette(true)
  }
}
