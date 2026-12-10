import {
  useMutation,
  useQuery,
  type UseMutationResult,
  type UseQueryResult
} from '@tanstack/react-query'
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

let watching: ReturnType<typeof setInterval> | null = null

/**
 * After Stripe opens (upgrade, cancel, change card): checks the plan with Stripe every few
 * seconds for a while, so paying shows up in Forge as soon as Stripe has it.
 */
export function watchPlanChange(): void {
  if (watching) clearInterval(watching)
  const before = JSON.stringify(queryClient.getQueryData(['hosting', 'plan']) ?? null)
  const until = Date.now() + 10 * 60_000
  watching = setInterval(() => {
    void window.forge.hosting.plan(true).then((res) => {
      if (!res.success) return
      const changed = JSON.stringify(res.data) !== before
      if (changed) {
        queryClient.setQueryData(['hosting', 'plan'], res.data)
        void queryClient.invalidateQueries({ queryKey: ['hosting'] })
      }
      if ((changed || Date.now() > until) && watching) {
        clearInterval(watching)
        watching = null
      }
    })
  }, 5_000)
}

/** Looks again after publishing, unpublishing or a plan change. */
export function refreshHosting(projectId?: string): Promise<void> {
  return queryClient.invalidateQueries({
    queryKey: projectId ? hostingKey(projectId) : ['hosting']
  })
}

/** An IPC error that keeps its code (e.g. "upgrade" when a domain needs Pro). */
export class HostingError extends Error {
  constructor(
    message: string,
    readonly code: string | undefined
  ) {
    super(message)
  }
}

/** Looks for a domain's TXT proof right away, instead of waiting for the next check. */
export function useDomainCheck(
  projectId: string
): UseMutationResult<unknown, HostingError, string> {
  return useMutation({
    mutationFn: async (hostname: string) => {
      const r = await window.forge.hosting.checkDomain(projectId, hostname)
      if (!r.success) throw new HostingError(r.error.message, r.error.code)
      return r.data
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: domainsKey(projectId) })
  })
}

/** Connects or disconnects one of the site's own domains. */
export function useDomainChange(
  projectId: string
): UseMutationResult<unknown, HostingError, { hostname: string; add: boolean }> {
  return useMutation({
    mutationFn: async ({ hostname, add }: { hostname: string; add: boolean }) => {
      const r = add
        ? await window.forge.hosting.addDomain(projectId, hostname)
        : await window.forge.hosting.removeDomain(projectId, hostname)
      if (!r.success) throw new HostingError(r.error.message, r.error.code)
      return r.data
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: domainsKey(projectId) })
  })
}
