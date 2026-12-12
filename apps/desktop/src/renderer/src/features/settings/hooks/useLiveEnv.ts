import { useMemo } from 'react'
import type { LiveEnv, LiveEnvRow } from '@shared/models'
import { useHostingStatus, useLiveEnv as useLiveEnvQuery } from '@renderer/queries/hosting'

/** The live site's take on each secret, by name, for the Secrets section's badges. */
export function useLiveEnv(projectId: string): {
  published: boolean
  live: LiveEnv | null
  error: string | null
  byKey: Map<string, LiveEnvRow>
} {
  const published = !!useHostingStatus(projectId)?.site
  const q = useLiveEnvQuery(projectId, published)
  const live = q.data ?? null
  const byKey = useMemo(() => new Map((live?.rows ?? []).map((r) => [r.key, r])), [live])
  return { published, live, error: q.error?.message ?? null, byKey }
}
