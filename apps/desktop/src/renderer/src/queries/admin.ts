import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { AdminStats } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

/** Whether the signed-in GitHub account is one of Forge's admins. Asked once a session. */
export function useIsAdmin(): boolean {
  return (
    useQuery({
      queryKey: ['admin', 'me'],
      queryFn: () => unwrap(window.forge.hosting.isAdmin()),
      staleTime: Infinity,
      retry: false
    }).data ?? false
  )
}

/** Forge's own admin stats for the last `days` days (totals only). */
export function useAdminStatsQuery(days: number): UseQueryResult<AdminStats, Error> {
  return useQuery({
    queryKey: ['admin', 'stats', days],
    queryFn: () => unwrap(window.forge.hosting.adminStats(days)),
    staleTime: 60_000
  })
}
