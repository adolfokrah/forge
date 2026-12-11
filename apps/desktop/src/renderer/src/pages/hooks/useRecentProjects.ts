import { useState } from 'react'
import type { Project } from '@shared/models'
import { useProjectList } from '@renderer/queries/projects'

/** Home's recent projects, and which one is being renamed in place. */
export function useRecentProjects(): {
  projects: Project[]
  renaming: string | null
  setRenaming: (id: string | null) => void
} {
  const [renaming, setRenaming] = useState<string | null>(null)
  const { projects } = useProjectList()
  return { projects, renaming, setRenaming }
}
