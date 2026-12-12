import { useCallback, useEffect } from 'react'
import type { SiteLogLine, TailState } from '@shared/models'
import { useProjects } from '@renderer/stores/projects'

const NO_LINES: SiteLogLine[] = []
const OFF: TailState = { state: 'off' }

/** The live site's log lines; the tail runs while `active`, and stops when it isn't. */
export function useSiteTail(
  projectId: string,
  active: boolean
): { lines: SiteLogLine[]; status: TailState; clear: () => void } {
  const lines = useProjects((s) => s.siteLogs[projectId] ?? NO_LINES)
  const status = useProjects((s) => s.tail[projectId] ?? OFF)
  useEffect(() => {
    if (!active) return
    void window.forge.hosting.tailStart(projectId)
    return () => void window.forge.hosting.tailStop(projectId)
  }, [projectId, active])
  const clear = useCallback(() => useProjects.getState().clearSiteLogs(projectId), [projectId])
  return { lines, status, clear }
}
