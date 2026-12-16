import { useState } from 'react'
import type { Project } from '@shared/models'
import { useProjectList } from '@renderer/queries/projects'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { listProjects } from '@renderer/features/projects/lib/project-list'

/** How many recent projects Home shows; the rest are on the Projects page. */
const SHOWN = 4

/** Home's recent projects: the latest few, opening one, renaming in place, and the full list. */
export function useRecentProjects(): {
  projects: Project[]
  /** More projects than shown: "View all" goes to the Projects page. */
  more: boolean
  openProject: (id: string) => void
  viewAll: () => void
  renamingId: string | null
  startRename: (id: string) => void
  doneRenaming: () => void
} {
  const { projects } = useProjectList()
  const open = useProjects((s) => s.open)
  const { go, setProjectPage } = useUi()
  const [renamingId, setRenamingId] = useState<string | null>(null)
  return {
    projects: listProjects(projects, '', 'recent').slice(0, SHOWN),
    more: projects.length > SHOWN,
    openProject: (id) => {
      open(id)
      setProjectPage(null)
      go('project')
    },
    viewAll: () => go('projects'),
    renamingId,
    startRename: setRenamingId,
    doneRenaming: () => setRenamingId(null)
  }
}
