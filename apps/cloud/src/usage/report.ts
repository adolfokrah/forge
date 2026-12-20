// What an owner's sites used this month, for the app's Usage page.

import { HttpError } from '../cf'
import { planFor, type Plan } from '../billing'
import type { PauseReason } from '../pause'
import { sitesOf } from '../sites'
import {
  ALLOWANCE,
  OVERAGE,
  costOf,
  estimateMonth,
  monthOf,
  monthRange,
  runningSince,
  total,
  type Used
} from './cost'
import { measure } from './measure'
import { spendingCap } from './spending-cap'
import { measuredSites } from './script-use'
import type { UsageEnv } from './types'

/** The month so far for one owner, as usageReport returns it. */
export interface UsageReport {
  plan: Plan
  period: { start: string; end: string }
  allowance: { requests: number; cpuMs: number }
  overage: typeof OVERAGE
  current: ReturnType<typeof costOf>
  estimate: ReturnType<typeof costOf>
  daily: { date: string; requests: number; cpuMs: number }[]
  bySite: Map<string, Used>
  paused: string[]
  pauseReason: PauseReason | null
  cap: number | null
}

/** This month so far, the estimate for the whole month, per site and per day. */
export async function usageReport(
  env: UsageEnv,
  owner: { id: number; login: string },
  now = new Date()
): Promise<UsageReport> {
  const sites = await sitesOf(env, owner.id)
  const month = monthOf(now)
  const { start, end } = monthRange(month)
  const { plan } = await planFor(env, owner)
  const measured = await measuredSites(env, owner.id, sites, month)
  const { bySite, daily } = await measure(env, measured, start, now)
  const used = total(bySite, measured)
  const elapsed = Math.max(1 / 24, (now.getTime() - start.getTime()) / 86_400_000)
  const estimate = estimateMonth(used, runningSince(measured, daily, start), now, end)
  if (!Number.isFinite(estimate.requests)) throw new HttpError(500, 'Could not estimate usage.')
  return {
    plan,
    period: { start: start.toISOString(), end: end.toISOString() },
    allowance: ALLOWANCE[plan],
    overage: OVERAGE,
    current: costOf(plan, used),
    estimate: costOf(plan, estimate),
    daily: Array.from({ length: Math.ceil(elapsed) }, (_, i) => {
      const date = new Date(start.getTime() + i * 86_400_000).toISOString().slice(0, 10)
      const u = daily.get(date)
      return { date, requests: u?.requests ?? 0, cpuMs: Math.round(u?.cpuMs ?? 0) }
    }),
    bySite,
    paused: sites.filter((s) => s.paused === month).map((s) => s.name),
    pauseReason: sites.find((s) => s.paused === month)?.pausedFor ?? null,
    cap: plan === 'pro' ? await spendingCap(env, owner.id) : null
  }
}
