import { useProjects } from '@renderer/stores/projects'
import { useReply } from './useReply'
import { usePreviewFix } from '@renderer/features/preview/hooks/usePreviewFix'

/** The preview failed to start after the chat began (and no reply is running): ask Forge to fix it. */
export function usePreviewStopped(projectId: string): {
  stopped: boolean
  fix: () => void
  canAsk: boolean
} {
  const status = useProjects((s) => s.preview[projectId])
  const { working } = useReply(projectId)
  const message = status?.state === 'failed' ? status.message : ''
  const { fix, canAsk } = usePreviewFix(projectId, message)
  // A run the person must allow first has its own card in the preview, not here.
  const stopped = status?.state === 'failed' && !status.approve && !working
  return { stopped, fix, canAsk }
}
