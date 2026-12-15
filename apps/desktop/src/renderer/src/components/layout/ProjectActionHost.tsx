import { ConfirmDialog } from '@renderer/features/projects/components/ConfirmDialog'
import { useProjectActionHost } from './hooks/useProjectActionHost'

/** Asks before removing or trashing the open project when the palette starts it. */
export function ProjectActionHost(): React.JSX.Element | null {
  const { project, confirming, close } = useProjectActionHost()
  if (!project || !confirming) return null
  return <ConfirmDialog project={project} kind={confirming} onClose={close} />
}
