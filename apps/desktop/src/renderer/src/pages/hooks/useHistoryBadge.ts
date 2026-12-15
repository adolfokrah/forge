import { useEffect } from 'react'
import { useUi } from '@renderer/stores/ui'
import { newestVersion, newVersionCount, seenIsStale, useVersions } from '@renderer/queries/history'
import type { Tab } from '../lib/project-tabs'

/** History's badge: versions saved since the person last looked (cleared by opening it). */
export function useHistoryBadge(projectId: string, tab: Tab): { newCount: number } {
  const versions = useVersions(projectId)
  const seen = useUi((s) => s.historySeen[projectId])
  const seeHistory = useUi((s) => s.seeHistory)
  const newCount = tab === 'history' ? 0 : newVersionCount(versions, seen)
  useEffect(() => {
    if (versions && (seen === undefined || tab === 'history' || seenIsStale(versions, seen)))
      seeHistory(projectId, newestVersion(versions))
  }, [versions, seen, tab, projectId, seeHistory])
  return { newCount }
}
