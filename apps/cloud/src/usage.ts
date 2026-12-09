// What sites cost to run, passed on fairly. Each plan includes an allowance of
// server requests and server time a month (Cloudflare charges Forge for both);
// plain pages and files are always free. Above the allowance:
//  - Pro: the extra is added to the next invoice, as its own line, on the 1st.
//  - Free: never billed. Its server sites pause until the next month (or Pro).

import { graphql, HttpError, type CfEnv } from './cf'
import { customerFor, planFor, stripe, type BillingEnv, type Plan } from './billing'
import { allOwners, isBillable, sitesOf, type SiteRecord } from './sites'
import { workerName } from './names'
import { pauseSite, resumeSite, type PauseReason } from './pause'
import { sendAlert, type AlertEnv } from './alerts'

export type UsageEnv = CfEnv & BillingEnv & AlertEnv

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

export const monthOf = (d: Date): string => d.toISOString().slice(0, 7)

export function monthRange(month: string): { start: Date; end: Date } {
  const [y, m] = month.split('-').map(Number)
  return { start: new Date(Date.UTC(y, m - 1, 1)), end: new Date(Date.UTC(y, m, 1)) }
}

/** Requests and server time per site and per day, from Cloudflare's analytics. */
export async function measure(
  env: CfEnv,
  sites: SiteRecord[],
  since: Date,
  until: Date
): Promise<{ bySite: Map<string, Used>; daily: Map<string, Used> }> {
  const bySite = new Map<string, Used>()
  const daily = new Map<string, Used>()
  if (!sites.length) return { bySite, daily }
  const byScript = new Map(sites.map((s) => [workerName(s.name), s.name]))
  const data = await graphql<{
    viewer?: {
      accounts?: {
        workersInvocationsAdaptive?: {
          dimensions: { scriptName: string; date: string }
          sum: { requests: number; errors: number; cpuTimeUs: number }
        }[]
      }[]
    }
  }>(
    env,
    `query ($account: String!, $scripts: [String!], $since: Time!, $until: Time!) {
      viewer { accounts(filter: { accountTag: $account }) {
        workersInvocationsAdaptive(limit: 10000,
          filter: { scriptName_in: $scripts, datetime_geq: $since, datetime_lt: $until }) {
          dimensions { scriptName date }
          sum { requests errors cpuTimeUs }
        }
      } }
    }`,
    { account: env.ACCOUNT_ID, scripts: [...byScript.keys()], since: since.toISOString(), until: until.toISOString() }
  )
  const add = (map: Map<string, Used>, key: string, r: Used): void => {
    const u = map.get(key) ?? { requests: 0, cpuMs: 0, errors: 0 }
    u.requests += r.requests
    u.cpuMs += r.cpuMs
    u.errors += r.errors
    map.set(key, u)
  }
  const billable = new Set(sites.filter(isBillable).map((s) => s.name))
  for (const row of data?.viewer?.accounts?.[0]?.workersInvocationsAdaptive ?? []) {
    const site = byScript.get(row.dimensions.scriptName)
    if (!site) continue
    const r = { requests: row.sum.requests, cpuMs: row.sum.cpuTimeUs / 1000, errors: row.sum.errors }
    add(bySite, site, r)
    if (billable.has(site)) add(daily, row.dimensions.date, r)
  }
  return { bySite, daily }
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
export function costOf(plan: Plan, used: { requests: number; cpuMs: number }): { requests: Line; cpuMs: Line; cents: number } {
  const line = (u: number, included: number, price: number): Line => {
    const extra = Math.max(0, Math.round(u) - included)
    const pricePerMillion = plan === 'pro' ? price : 0
    return { used: Math.round(u), included, extra, pricePerMillion, cents: Math.round((extra / 1e6) * pricePerMillion) }
  }
  const requests = line(used.requests, ALLOWANCE[plan].requests, OVERAGE.requestsPerMillion)
  const cpuMs = line(used.cpuMs, ALLOWANCE[plan].cpuMs, OVERAGE.cpuMsPerMillion)
  return { requests, cpuMs, cents: requests.cents + cpuMs.cents }
}

const total = (bySite: Map<string, Used>, sites: SiteRecord[]): { requests: number; cpuMs: number } => {
  let requests = 0
  let cpuMs = 0
  for (const s of sites.filter(isBillable)) {
    const u = bySite.get(s.name)
    requests += u?.requests ?? 0
    cpuMs += u?.cpuMs ?? 0
  }
  return { requests, cpuMs }
}

/* ---------- spending limit (Pro) ---------- */

const capKey = (owner: number): string => `cap:${owner}`

/** The most a Pro customer wants to pay on top of the plan each month, in cents; null = no limit. */
export async function spendingCap(env: { SITES: KVNamespace }, owner: number): Promise<number | null> {
  const v = await env.SITES.get(capKey(owner))
  return v === null ? null : Number(v)
}

export async function setSpendingCap(env: UsageEnv, owner: number, cents: number | null, now = new Date()): Promise<void> {
  if (cents === null) await env.SITES.delete(capKey(owner))
  else await env.SITES.put(capKey(owner), String(cents))
  // Raised or removed: sites paused by the old limit come back if they're now under it.
  const sites = await sitesOf(env, owner)
  if (!sites.some((s) => s.pausedFor === 'cap' && s.paused === monthOf(now))) return
  const r = monthRange(monthOf(now))
  const { bySite } = await measure(env, sites, r.start, now)
  const extra = costOf('pro', total(bySite, sites)).cents
  if (cents === null || extra < cents)
    for (const s of sites.filter((x) => x.pausedFor === 'cap')) await resumeSite(env, s)
}

/* ---------- pausing and resuming ---------- */

/** Brings back sites whose pause no longer applies: a new month, or Pro for free-plan pauses. */
export async function resumeSites(env: UsageEnv, owner: number, plan: Plan, now = new Date()): Promise<void> {
  for (const s of await sitesOf(env, owner)) {
    if (!s.paused) continue
    // A spending-limit pause lasts the month (or until the limit is raised); a free-plan
    // pause lasts the month unless the owner moves to Pro.
    const stillApplies = s.paused === monthOf(now) && (s.pausedFor === 'cap' || plan === 'free')
    if (!stillApplies) await resumeSite(env, s)
  }
}

async function pauseServerSites(env: UsageEnv, sites: SiteRecord[], reason: PauseReason, now: Date): Promise<string[]> {
  const month = monthOf(now)
  const paused: string[] = []
  for (const s of sites.filter((x) => isBillable(x) && x.paused !== month)) {
    await pauseSite(env, s, reason, month)
    paused.push(s.name)
  }
  return paused
}

/* ---------- billing Pro's extra ---------- */

const fmtMillions = (n: number): string => `${(n / 1e6).toFixed(n < 1e7 ? 2 : 1)} million`
const monthName = (month: string): string =>
  monthRange(month).start.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

/** Adds last month's extra usage to the owner's next invoice, once. */
async function billMonth(env: UsageEnv, owner: number, month: string, used: { requests: number; cpuMs: number }): Promise<void> {
  const done = `billed:${owner}:${month}`
  if (await env.SITES.get(done)) return
  const bill = costOf('pro', used)
  // Never more than the customer's spending limit (sites pause when it's reached).
  const cap = await spendingCap(env, owner)
  if (cap !== null && bill.cents > cap) {
    bill.requests.cents = Math.min(bill.requests.cents, cap)
    bill.cpuMs.cents = Math.min(bill.cpuMs.cents, cap - bill.requests.cents)
    bill.cents = cap
  }
  const customer = await customerFor(env, { id: owner, login: '' }, false)
  if (customer && bill.cents > 0) {
    const items: [string, Line, string][] = [
      ['requests', bill.requests, 'Extra server requests'],
      ['cpu', bill.cpuMs, 'Extra server time']
    ]
    for (const [kind, l, label] of items) {
      if (l.cents <= 0) continue
      await stripe(env, 'POST', '/invoiceitems', {
        customer,
        currency: 'usd',
        amount: l.cents,
        description: `${label}, ${monthName(month)}: ${fmtMillions(l.extra)}${kind === 'cpu' ? ' ms' : ''} over the ${fmtMillions(l.included)}${kind === 'cpu' ? ' ms' : ''} included, at $${(l.pricePerMillion / 100).toFixed(2)} per million`,
        discountable: false,
        'metadata[forge_month]': month,
        'metadata[forge_kind]': kind
      }, `forge-usage-${owner}-${month}-${kind}`)
    }
  }
  await env.SITES.put(done, '1', { expirationTtl: 400 * 86_400 })
}

const money = (cents: number): string => `$${(cents / 100).toFixed(2)}`
const pct = (used: number, included: number): number => Math.round((used / included) * 100)

/** Warnings by email at 80% and when going over; pauses when over Free or the spending limit. */
async function checkMonth(
  env: UsageEnv,
  owner: number,
  plan: Plan,
  sites: SiteRecord[],
  used: { requests: number; cpuMs: number },
  now: Date
): Promise<void> {
  const month = monthOf(now)
  const resets = monthRange(month).end.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const a = ALLOWANCE[plan]
  const share = Math.max(used.requests / a.requests, used.cpuMs / a.cpuMs)
  const lines = `Server requests: ${Math.round(used.requests).toLocaleString('en-US')} of ${a.requests.toLocaleString('en-US')} included (${pct(used.requests, a.requests)}%)\nServer time: ${Math.round(used.cpuMs).toLocaleString('en-US')} ms of ${a.cpuMs.toLocaleString('en-US')} ms included (${pct(used.cpuMs, a.cpuMs)}%)`

  if (plan === 'free' && share > 1) {
    const paused = await pauseServerSites(env, sites, 'free', now)
    if (paused.length)
      await sendAlert(env, owner, month, 'paused', 'Your Forge sites are paused until next month',
        `Your sites used this month's free server allowance, so these sites are paused until ${resets}: ${paused.join(', ')}.\nVisitors see a "taking a short break" page. You haven't been charged anything.\n\n${lines}\n\nUpgrade to Forge Pro to bring them back right away; Pro includes 20 times more.`)
    return
  }
  if (plan === 'pro') {
    const bill = costOf('pro', used)
    const cap = await spendingCap(env, owner)
    if (cap !== null && bill.cents >= cap) {
      const paused = await pauseServerSites(env, sites, 'cap', now)
      if (paused.length)
        await sendAlert(env, owner, month, 'cap', 'Your Forge spending limit was reached',
          `Extra usage this month reached your limit of ${money(cap)}, so these sites are paused until ${resets}: ${paused.join(', ')}.\nYou won't be charged more than ${money(cap)} on top of your plan.\n\n${lines}\n\nTo bring them back now, raise or remove the limit in Forge.`)
      return
    }
    if (share > 1) {
      await sendAlert(env, owner, month, 'over', 'Your Forge sites went over the Pro allowance',
        `Your sites have used more than Forge Pro includes this month. Extra usage so far: ${money(bill.cents)}, added to your next invoice as its own line.\n\n${lines}\n\nPrices above the allowance: $1.00 per extra million requests, $0.05 per extra million ms.${cap === null ? '\nYou can set a monthly spending limit in Forge so it never goes above an amount you choose.' : ''}`)
      return
    }
  }
  if (share >= 0.8)
    await sendAlert(env, owner, month, 'near', `Your Forge sites have used ${Math.round(share * 100)}% of this month's allowance`,
      `A heads-up: your sites have used ${Math.round(share * 100)}% of what your ${plan === 'pro' ? 'Pro' : 'free'} plan includes this month. It starts again on ${resets}.\n\n${lines}\n\n${plan === 'pro' ? 'Above the allowance, extra usage is added to your next invoice ($1.00 per extra million requests, $0.05 per extra million ms).' : 'If it goes over, sites with server code pause until next month. You will never be charged on the free plan.'}`)
}

/** The daily job (cron): bill Pro's extra on the 1st, resume what no longer needs pausing, then check this month. */
export async function dailyUsageJob(env: UsageEnv, now = new Date()): Promise<void> {
  const firstOfMonth = now.getUTCDate() === 1
  const lastMonth = monthOf(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)))
  for (const owner of await allOwners(env)) {
    try {
      let sites = await sitesOf(env, owner)
      if (!sites.some(isBillable)) continue
      const { plan } = await planFor(env, { id: owner, login: '' }, true)
      if (firstOfMonth && plan === 'pro') {
        const r = monthRange(lastMonth)
        const { bySite } = await measure(env, sites, r.start, r.end)
        await billMonth(env, owner, lastMonth, total(bySite, sites))
      }
      await resumeSites(env, owner, plan, now)
      sites = await sitesOf(env, owner)
      const r = monthRange(monthOf(now))
      const { bySite } = await measure(env, sites, r.start, now)
      await checkMonth(env, owner, plan, sites, total(bySite, sites), now)
    } catch (e) {
      console.log(`usage job failed for ${owner}:`, (e as Error).message)
    }
  }
}

/** This month so far, the estimate for the whole month, per site and per day. */
export async function usageReport(env: UsageEnv, owner: { id: number; login: string }, now = new Date()) {
  const sites = await sitesOf(env, owner.id)
  const month = monthOf(now)
  const { start, end } = monthRange(month)
  const { plan } = await planFor(env, owner)
  const { bySite, daily } = await measure(env, sites, start, now)
  const used = total(bySite, sites)
  const elapsed = Math.max(1 / 24, (now.getTime() - start.getTime()) / 86_400_000)
  const days = (end.getTime() - start.getTime()) / 86_400_000
  const estimate = { requests: (used.requests / elapsed) * days, cpuMs: (used.cpuMs / elapsed) * days }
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
