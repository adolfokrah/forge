import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueries,
  useQuery,
  type UseInfiniteQueryResult,
  type UseMutationResult,
  type UseQueryResult
} from '@tanstack/react-query'
import type {
  BillingUsage,
  HostingPlan,
  HostingStatus,
  LiveEnv,
  SiteLogHistory,
  SiteAnalytics,
  SiteDomain,
  SiteDomains
} from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

// Forge hosting: a project's published site, its domains, the plan and billing.

/** Every query about one project's hosting starts with this. */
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

/** The project's secrets against what its live site runs with (published sites only). */
export function useLiveEnv(projectId: string, enabled: boolean): UseQueryResult<LiveEnv> {
  return useQuery({
    queryKey: [...hostingKey(projectId), 'env'],
    queryFn: (): Promise<LiveEnv> => unwrap(window.forge.hosting.liveEnv(projectId)),
    enabled
  })
}

/**
 * The site's kept log over the last `hours`, newest page first; the next page is the
 * entries before the oldest one seen. Fetched only while the Live site tab is open.
 */
export function useSiteLogHistory(
  projectId: string,
  hours: number,
  enabled: boolean
): UseInfiniteQueryResult<{ pages: SiteLogHistory[] }> {
  return useInfiniteQuery({
    queryKey: [...hostingKey(projectId), 'logs', hours],
    queryFn: ({ pageParam }): Promise<SiteLogHistory> => {
      const to = pageParam ?? Date.now()
      return unwrap(window.forge.hosting.logs(projectId, { from: to - hours * 3_600_000, to }))
    },
    initialPageParam: null as number | null,
    getNextPageParam: (last) => (last.more && last.oldest ? last.oldest - 1 : undefined),
    enabled,
    staleTime: 30_000
  })
}

/** The query key for a project's own domains. */
export const domainsKey = (projectId: string) => [...hostingKey(projectId), 'domains'] as const

/**
 * How soon to look at a site's domains again: every 10 seconds while one gets its https
 * certificate (minutes away), every 30 while records are awaited, not at all once all are live.
 */
function domainRecheck(data: SiteDomains | undefined): number | false {
  const states = data?.domains.map((d) => d.state) ?? []
  if (states.includes('certificate')) return 10_000
  return states.some((s) => s !== 'live') ? 30_000 : false
}

/** The site's own domains (Pro) and how to point them, loaded only when asked for, and
 * looked at again until every domain is live (domainRecheck). */
export function useDomainsInfo(projectId: string, enabled = true): UseQueryResult<SiteDomains> {
  return useQuery({
    queryKey: domainsKey(projectId),
    queryFn: (): Promise<SiteDomains> => unwrap(window.forge.hosting.domains(projectId)),
    enabled,
    refetchInterval: (q) => domainRecheck(q.state.data)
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

/** What the server says about a site name: free, already the person's, or why not. */
export interface SiteNameAnswer {
  available: boolean
  mine: boolean
  reason: string | null
  url: string
}

/** Is this site name free? */
export function useSiteNameCheck(name: string, enabled: boolean): UseQueryResult<SiteNameAnswer> {
  return useQuery({
    queryKey: ['hosting', 'name', name],
    queryFn: () => unwrap(window.forge.hosting.check(name)),
    enabled,
    staleTime: 0,
    gcTime: 60_000,
    // The last answer stays up while the next name is checked.
    placeholderData: keepPreviousData
  })
}

/**
 * The plan asked fresh from Stripe each time, and again when the window comes back (from
 * paying or managing billing in the browser), so a new plan shows.
 */
export function useFreshHostingPlan(): UseQueryResult<HostingPlan> {
  return useQuery({
    queryKey: ['hosting', 'plan', 'fresh'],
    queryFn: () => unwrap(window.forge.hosting.plan(true)),
    staleTime: 0,
    refetchOnWindowFocus: 'always'
  })
}

/** This month's usage, costs and invoices, asked fresh like the plan. */
export function useBillingUsage(): UseQueryResult<BillingUsage> {
  return useQuery({
    queryKey: ['hosting', 'usage'],
    queryFn: () => unwrap(window.forge.hosting.usage()),
    staleTime: 0,
    refetchOnWindowFocus: 'always'
  })
}

/** A published site's visitors and server traffic over the last `days`. */
export function useSiteAnalytics(projectId: string, days: number): UseQueryResult<SiteAnalytics> {
  return useQuery({
    queryKey: ['hosting', projectId, 'analytics', days],
    queryFn: () => unwrap(window.forge.hosting.analytics(projectId, days)),
    // New visits take a minute or two to arrive; keep the numbers fresh while the tab is open.
    refetchInterval: 60_000,
    // The last numbers stay up while another range loads.
    placeholderData: keepPreviousData
  })
}

type Hosting = Window['forge']['hosting']

/** Builds the project's site and puts it live under `name`. */
export function publishSite(projectId: string, name: string): ReturnType<Hosting['publish']> {
  return window.forge.hosting.publish(projectId, name)
}

/** Takes the project's site offline and frees its address. */
export function unpublishSite(projectId: string): ReturnType<Hosting['unpublish']> {
  return window.forge.hosting.unpublish(projectId)
}

/** Opens the project's live site in the browser. */
export function openSite(projectId: string): ReturnType<Hosting['open']> {
  return window.forge.hosting.open(projectId)
}

/** Sets Pro's monthly limit on extra charges, in cents (null = no limit). */
export function setSpendingCap(cents: number | null): ReturnType<Hosting['setCap']> {
  return window.forge.hosting.setCap(cents)
}

/** Opens Stripe's page to upgrade or manage billing. */
export function openStripe(kind: 'upgrade' | 'manage'): ReturnType<Hosting['billing']> {
  return window.forge.hosting.billing(kind)
}

/** Opens a Stripe invoice (to view or pay it) in the browser. */
export function openInvoice(url: string): ReturnType<Hosting['invoice']> {
  return window.forge.hosting.invoice(url)
}

/** Several projects' hosting status at once, for the list of every site in Settings. */
export function useHostingStatuses(projectIds: string[]): (HostingStatus | null)[] {
  return useQueries({
    queries: projectIds.map((id) => ({
      queryKey: [...hostingKey(id), 'status'],
      queryFn: () => unwrap(window.forge.hosting.status(id))
    }))
  }).map((q) => q.data ?? null)
}

/** Several sites' own domains at once (Settings' list of every domain), checked like one site's. */
export function useDomainsOf(projectIds: string[]): SiteDomain[][] {
  return useQueries({
    queries: projectIds.map((id) => ({
      queryKey: domainsKey(id),
      queryFn: (): Promise<SiteDomains> => unwrap(window.forge.hosting.domains(id)),
      refetchInterval: (q: { state: { data?: SiteDomains } }) => domainRecheck(q.state.data)
    }))
  }).map((q) => q.data?.domains ?? NO_DOMAINS)
}
