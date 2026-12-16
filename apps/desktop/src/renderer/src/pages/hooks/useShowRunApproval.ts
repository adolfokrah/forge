import { useEffect } from 'react'
import { useProjects } from '@renderer/stores/projects'
import { showSite } from '@renderer/features/preview/lib/show-site'

/**
 * When the preview waits for the person to allow how the project starts, the card that
 * asks is in the site's tab: the pane opens on it, so it's never hidden behind a closed
 * pane (and the AI, which can't start the site itself, isn't left waiting).
 */
export function useShowRunApproval(projectId: string): void {
  const asking = useProjects((s) => {
    const p = s.preview[projectId]
    return p?.state === 'failed' && !!p.approve ? p.message : null
  })
  useEffect(() => {
    if (asking) showSite(projectId)
  }, [projectId, asking])
}
