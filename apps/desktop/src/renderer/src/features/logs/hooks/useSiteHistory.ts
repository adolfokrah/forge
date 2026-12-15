import { useMemo, useState } from 'react'
import type { SiteLogLine } from '@shared/models'
import { useSiteLogHistory } from '@renderer/queries/hosting'

/** How far back the Live site tab starts: the kept log's last hour, day or week. */
export const RANGES = [
  { hours: 1, label: 'Last hour' },
  { hours: 24, label: 'Last 24 hours' },
  { hours: 24 * 7, label: 'Last 7 days' }
] as const

/** The kept log before the live stream, with the range picker and "load older". */
export function useSiteHistory(
  projectId: string,
  active: boolean
): {
  lines: SiteLogLine[]
  loading: boolean
  error: string | null
  more: boolean
  loadOlder: () => void
  hours: number
  setHours: (h: number) => void
  /** The chosen range in words ("Last hour"). */
  rangeLabel: string
} {
  const [hours, setHours] = useState<number>(RANGES[0].hours)
  const q = useSiteLogHistory(projectId, hours, active)
  // Pages arrive newest first; the panel reads oldest first.
  const lines = useMemo(
    () => [...(q.data?.pages ?? [])].reverse().flatMap((p) => p.lines),
    [q.data]
  )
  return {
    lines,
    loading: q.isLoading || q.isFetchingNextPage,
    error: q.error?.message ?? null,
    more: !!q.hasNextPage,
    loadOlder: () => void q.fetchNextPage(),
    hours,
    setHours,
    rangeLabel: RANGES.find((r) => r.hours === hours)?.label ?? RANGES[0].label
  }
}
