import { useCurrentProject } from '@renderer/queries/projects'
import { appWindowAction } from '@renderer/queries/preview'

/** A desktop app's own window (it runs outside Forge): whether there is one, and its buttons. */
export function useAppWindow(projectId: string): {
  isDesktop: boolean
  show: () => void
  restart: () => void
} {
  const project = useCurrentProject()
  return {
    isDesktop: project?.id === projectId && project.kind === 'desktop',
    show: () => appWindowAction(projectId, 'show'),
    restart: () => appWindowAction(projectId, 'restart')
  }
}
