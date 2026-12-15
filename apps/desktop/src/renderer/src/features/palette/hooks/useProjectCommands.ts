import { useMemo } from 'react'
import { useProjectList } from '@renderer/queries/projects'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import type { Command } from '../types'

/** One palette command per project, so typing a project's name opens it. */
export function useProjectCommands(): Command[] {
  const { projects } = useProjectList()
  const open = useProjects((s) => s.open)
  const go = useUi((s) => s.go)
  return useMemo(
    () =>
      projects.map((p) => ({
        id: `open-project:${p.id}`,
        icon: 'folder',
        label: `Project: Open ${p.name}`,
        run: () => {
          open(p.id)
          go('project')
        }
      })),
    [projects, open, go]
  )
}
