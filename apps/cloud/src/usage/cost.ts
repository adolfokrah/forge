// Pure sums for usage: months, what each plan includes, and what the extra costs.

import type { Plan } from '../billing'
import { isBillable, type SiteRecord } from '../sites'

/** Included each month (UTC calendar month). */
export const ALLOWANCE: Record<Plan, { requests: number; cpuMs: number }> = {
  free: { requests: 100_000, cpuMs: 1_000_000 },
  pro: { requests: 2_000_000, cpuMs: 10_000_000 }
}

/** Pro's price above the allowance, in cents per million. (Cloudflare: 30¢ and 2¢.) */
export const OVERAGE = { requestsPerMillion: 100, cpuMsPerMillion: 5 }

export interface Used {
  requests: number
  cpuMs: number
  errors: number
}

/** The UTC month of a date, like 2026-12. */
export const monthOf = (d: Date): string => d.toISOString().slice(0, 7)

/** The first moment of a month and of the month after it (UTC). */
export function monthRange(month: string): { start: Date; end: Date } {
  const [y, m] = month.split('-').map(Number)
  return { start: new Date(Date.UTC(y, m - 1, 1)), end: new Date(Date.UTC(y, m, 1)) }
}

export interface Line {
  used: number
  included: number
  extra: number
  /** Cents per million above the allowance; 0 on Free (never billed). */
  pricePerMillion: number
  cents: number
}

/** The bill for a month's billable usage on a plan. */
export function costOf(
  plan: Plan,
  used: { requests: number; cpuMs: number }
): { requests: Line; cpuMs: Line; cents: number } {
  const line = (u: number, included: number, price: number): Line => {
    const extra = Math.max(0, Math.round(u) - included)
    const pricePerMillion = plan === 'pro' ? price : 0
    return {
      used: Math.round(u),
      included,
      extra,
      pricePerMillion,
      cents: Math.round((extra / 1e6) * pricePerMillion)
    }
  }
  const requests = line(used.requests, ALLOWANCE[plan].requests, OVERAGE.requestsPerMillion)
  const cpuMs = line(used.cpuMs, ALLOWANCE[plan].cpuMs, OVERAGE.cpuMsPerMillion)
  return { requests, cpuMs, cents: requests.cents + cpuMs.cents }
}

/** Requests and server time of the billable sites, added up. */
export const total = (
  bySite: Map<string, Used>,
  sites: SiteRecord[]
): { requests: number; cpuMs: number } => {
  let requests = 0
  let cpuMs = 0
  for (const s of sites.filter(isBillable)) {
    const u = bySite.get(s.name)
    requests += u?.requests ?? 0
    cpuMs += u?.cpuMs ?? 0
  }
  return { requests, cpuMs }
}

/**
 * When this month's server usage started: the earliest billable site published this month,
 * or the first day with usage if that is earlier (a site deleted since). Sites older than
 * the month count from the 1st.
 */
export function runningSince(sites: SiteRecord[], daily: Map<string, Used>, start: Date): Date {
  const times = sites.filter(isBillable).map((s) => Date.parse(s.createdAt))
  const firstUse = [...daily.keys()].sort()[0]
  if (firstUse) times.push(Date.parse(`${firstUse}T00:00:00Z`))
  const known = times.filter(Number.isFinite)
  return new Date(Math.max(start.getTime(), known.length ? Math.min(...known) : start.getTime()))
}

/** The whole month at the pace the sites have run so far (not spread over days before they existed). */
export function estimateMonth(
  used: { requests: number; cpuMs: number },
  since: Date,
  now: Date,
  end: Date
): { requests: number; cpuMs: number } {
  const ran = Math.max(1 / 24, (now.getTime() - since.getTime()) / 86_400_000)
  const span = (end.getTime() - since.getTime()) / 86_400_000
  return { requests: (used.requests / ran) * span, cpuMs: (used.cpuMs / ran) * span }
}
