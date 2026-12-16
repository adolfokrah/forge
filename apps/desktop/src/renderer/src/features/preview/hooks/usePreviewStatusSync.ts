import { useEffect } from 'react'
import { useProjects } from '@renderer/stores/projects'

/** How often a shown preview that isn't running checks in with main. */
const CHECK_MS = 3000

/**
 * Keeps a shown preview's status from going stale: while it isn't running, asks main
 * again every few seconds. A missed "running" event (the window reloaded) then can't leave
 * "Getting the preview ready…" up for good, and a preview that stopped comes back.
 */
export function usePreviewStatusSync(projectId: string, active: boolean): void {
  const running = useProjects((s) => s.preview[projectId]?.state === 'running')
  useEffect(() => {
    if (!active || running) return
    const { refreshPreview } = useProjects.getState()
    refreshPreview(projectId)
    const timer = setInterval(() => refreshPreview(projectId), CHECK_MS)
    return () => clearInterval(timer)
  }, [projectId, active, running])
}
