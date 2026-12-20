import { useState } from 'react'
import type { Project } from '@shared/models'
import { useProjectList } from '@renderer/queries/projects'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { listProjects, type ProjectSort } from '../lib/project-list'

/** The Projects page: search, order, opening a project, starting one, renaming in place. */
export function useProjectsView(): {
  projects: Project[]
  loaded: boolean
  total: number
  query: string
  setQuery: (q: string) => void
  sort: ProjectSort
  setSort: (s: ProjectSort) => void
  openProject: (id: string) => void
  newProject: () => void
  renamingId: string | null
  startRename: (id: string) => void
  doneRenaming: () => void
  layout: 'grid' | 'list'
  setLayout: (layout: 'grid' | 'list') => void
} {
  const { projects, loaded } = useProjectList()
  const open = useProjects((s) => s.open)
  const { go, setProjectPage, startNewProject, projectsLayout, setProjectsLayout } = useUi()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<ProjectSort>('recent')
  const [renamingId, setRenamingId] = useState<string | null>(null)
  return {
    projects: listProjects(projects, query, sort),
    loaded,
    total: projects.length,
    query,
    setQuery,
    sort,
    setSort,
    openProject: (id) => {
      open(id)
      setProjectPage(null)
      go('project')
    },
    // A new project starts on Home, with the picker for where its files go open.
    newProject: startNewProject,
    renamingId,
    startRename: setRenamingId,
    doneRenaming: () => setRenamingId(null),
    layout: projectsLayout,
    setLayout: setProjectsLayout
  }
}
