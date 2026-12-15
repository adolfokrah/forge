import { useState } from 'react'
import type { Project } from '@shared/models'
import { useProjectList } from '@renderer/queries/projects'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { PROJECTS_SHOWN } from '../lib/constants'

/** The sidebar's projects: the most recent ones, which are open in the tree, and opening one. */
export function useProjectTree(): {
  projects: Project[]
  loaded: boolean
  hasMore: boolean
  currentId: string | null
  isExpanded: (id: string) => boolean
  toggle: (id: string) => void
  openProject: (id: string) => void
  /** Every project is listed (after "All projects"), not just the latest few. */
  showingAll: boolean
  toggleAll: () => void
  newProject: () => void
  renamingId: string | null
  startRename: (id: string) => void
  doneRenaming: () => void
} {
  const { projects, loaded } = useProjectList()
  const currentId = useProjects((s) => s.currentId)
  const open = useProjects((s) => s.open)
  const { page, go, projectAction, startProjectAction, setProjectPage } = useUi()
  // Renaming in place: from a row's ⋯ menu, or the palette's "Rename project" (the open one).
  const [renaming, setRenaming] = useState<string | null>(null)
  // Projects the person opened or closed in the tree; the open project starts expanded.
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  // "All projects" lists every project right here in the sidebar.
  const [showingAll, setShowingAll] = useState(false)
  const inProject = page === 'project' ? currentId : null

  const recent = [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const isExpanded = (id: string): boolean => expanded[id] ?? id === inProject

  return {
    projects: showingAll ? recent : recent.slice(0, PROJECTS_SHOWN),
    loaded,
    hasMore: recent.length > PROJECTS_SHOWN,
    currentId: inProject,
    isExpanded,
    toggle: (id) => setExpanded((e) => ({ ...e, [id]: !isExpanded(id) })),
    openProject: (id) => {
      open(id)
      go('project')
      // A project opens on its chat and pane, not on Connectors or Neon.
      setProjectPage(null)
      setExpanded((e) => ({ ...e, [id]: true }))
    },
    showingAll,
    toggleAll: () => setShowingAll((s) => !s),
    newProject: () => go('home'),
    renamingId: renaming ?? (projectAction?.kind === 'rename' ? currentId : null),
    startRename: setRenaming,
    doneRenaming: () => {
      setRenaming(null)
      if (projectAction?.kind === 'rename') startProjectAction(null)
    }
  }
}
