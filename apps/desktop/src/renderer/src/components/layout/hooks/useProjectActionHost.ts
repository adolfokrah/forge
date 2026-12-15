import type { Project } from '@shared/models'
import { useCurrentProject } from '@renderer/queries/projects'
import { useUi } from '@renderer/stores/ui'

/** The palette's "Remove project" / "Move to Trash" for the open project, and closing it. */
export function useProjectActionHost(): {
  project: Project | undefined
  confirming: 'remove' | 'trash' | null
  close: () => void
} {
  const project = useCurrentProject()
  const { projectAction, startProjectAction } = useUi()
  const confirming =
    project && (projectAction?.kind === 'remove' || projectAction?.kind === 'trash')
      ? projectAction.kind
      : null
  return { project, confirming, close: () => startProjectAction(null) }
}
