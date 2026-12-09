import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { HostingPlan, HostingStatus, SiteDomain, SiteDomains } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

// Forge hosting: a project's published site, its domains, the plan and billing.

export const hostingKey = (projectId: string) => ['hosting', projectId] as const

/** Whether the project is published, and whether the live site is behind. */
export function useHostingStatus(projectId: string): HostingStatus | null {
  return (
    useQuery({
      queryKey: [...hostingKey(projectId), 'status'],
      queryFn: () => unwrap(window.forge.hosting.status(projectId))
    }).data ?? null
  )
}

export const domainsKey = (projectId: string) => [...hostingKey(projectId), 'domains'] as const

/** The site's own domains (Pro) and how to point them, loaded only when asked for. Until
 * every domain is live it looks again every 30 seconds. */
export function useDomainsInfo(projectId: string, enabled = true): UseQueryResult<SiteDomains> {
  return useQuery({
    queryKey: domainsKey(projectId),
    queryFn: (): Promise<SiteDomains> => unwrap(window.forge.hosting.domains(projectId)),
    enabled,
    refetchInterval: (q) => (q.state.data?.domains.some((d) => d.state !== 'live') ? 30_000 : false)
  })
}

/** Just the domains, for lists. */
export function useSiteDomains(projectId: string, enabled: boolean): SiteDomain[] {
  return useDomainsInfo(projectId, enabled).data?.domains ?? NO_DOMAINS
}

const NO_DOMAINS: SiteDomain[] = []

/** The Forge hosting plan (Free or Pro). */
export function useHostingPlan(enabled = true): HostingPlan | null {
  return (
    useQuery({
      queryKey: ['hosting', 'plan'],
      queryFn: () => unwrap(window.forge.hosting.plan(false)),
      enabled
    }).data ?? null
  )
}

/** Looks again after publishing, unpublishing or a plan change. */
export function refreshHosting(projectId?: string): Promise<void> {
  return queryClient.invalidateQueries({
    queryKey: projectId ? hostingKey(projectId) : ['hosting']
  })
}
