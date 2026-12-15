import { useMemo } from 'react'
import type { LiveEnv, LiveEnvRow } from '@shared/models'
import { useHostingStatus, useLiveEnv as useLiveEnvQuery } from '@renderer/queries/hosting'

/**
 * The live site's take on each secret, by name, and the ones it still has that are gone
 * from here, for the Secrets page.
 */
export function useLiveEnv(projectId: string): {
  published: boolean
  live: LiveEnv | null
  error: string | null
  byKey: Map<string, LiveEnvRow>
  removed: LiveEnvRow[]
} {
  const published = !!useHostingStatus(projectId)?.site
  const q = useLiveEnvQuery(projectId, published)
  const live = q.data ?? null
  const byKey = useMemo(() => new Map((live?.rows ?? []).map((r) => [r.key, r])), [live])
  const removed = useMemo(() => (live?.rows ?? []).filter((r) => r.state === 'removed'), [live])
  return { published, live, error: q.error?.message ?? null, byKey, removed }
}
