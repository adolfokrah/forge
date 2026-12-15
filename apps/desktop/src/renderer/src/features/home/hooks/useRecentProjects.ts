import { useState } from 'react'
import type { Project } from '@shared/models'
import { useProjectList } from '@renderer/queries/projects'
import { RECENT_SHOWN } from '../lib/starters'

/** Home's recent projects (newest first), whether all are listed, and which one is being renamed in place. */
export function useRecentProjects(): {
  projects: Project[]
  hasMore: boolean
  showingAll: boolean
  toggleAll: () => void
  renaming: string | null
  setRenaming: (id: string | null) => void
} {
  const [renaming, setRenaming] = useState<string | null>(null)
  const [showingAll, setShowingAll] = useState(false)
  const { projects } = useProjectList()
  const recent = [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return {
    projects: showingAll ? recent : recent.slice(0, RECENT_SHOWN),
    hasMore: recent.length > RECENT_SHOWN,
    showingAll,
    toggleAll: () => setShowingAll((s) => !s),
    renaming,
    setRenaming
  }
}
