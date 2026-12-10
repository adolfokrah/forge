// What sites cost to run, passed on fairly. Each plan includes an allowance of
// server requests and server time a month (Cloudflare charges Forge for both);
// plain pages and files are always free. Above the allowance:
//  - Pro: the extra is added to the next invoice, as its own line, on the 1st.
//  - Free: never billed. Its server sites pause until the next month (or Pro).

import { graphql, HttpError, type CfEnv } from './cf'
import { customerFor, planFor, stripe, type BillingEnv, type Plan } from './billing'
import { billExtraSites, notePeakSites, ownersWithPeak } from './limits'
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

/** When an owner ran a site's script: [from, to); an open `to` runs until now. */
export interface UseWindow {
  from: Date
  to: Date | null
}

/** A site to measure, limited to the times this owner ran it (whole period when unset). */
export type MeasuredSite = SiteRecord & { windows?: UseWindow[] }

type InvocationRows = {
  viewer?: {
    accounts?: {
      workersInvocationsAdaptive?: {
        dimensions: { scriptName: string; date: string }
        sum: { requests: number; errors: number; cpuTimeUs: number }
      }[]
    }[]
  }
}

/**
 * Requests and server time per site and per day, from Cloudflare's analytics. Analytics only
 * know the script name, so each site is counted only within its own windows: a name that
 * changed hands in the month is split between its owners by time.
 */
export async function measure(
  env: CfEnv,
  sites: MeasuredSite[],
  since: Date,
  until: Date
): Promise<{ bySite: Map<string, Used>; daily: Map<string, Used> }> {
  const bySite = new Map<string, Used>()
  const daily = new Map<string, Used>()
  if (!sites.length) return { bySite, daily }
  // One query per distinct time range, covering every script measured over it.
  const groups = new Map<string, { from: Date; to: Date; scripts: Map<string, string> }>()
  for (const s of sites) {
    for (const w of s.windows ?? [{ from: since, to: until }]) {
      const from = new Date(Math.max(since.getTime(), w.from.getTime()))
      const to = new Date(Math.min(until.getTime(), (w.to ?? until).getTime()))
      if (from >= to) continue
      const key = `${from.toISOString()}|${to.toISOString()}`
      const g = groups.get(key) ?? { from, to, scripts: new Map<string, string>() }
      g.scripts.set(workerName(s.name), s.name)
      groups.set(key, g)
    }
  }
  const add = (map: Map<string, Used>, key: string, r: Used): void => {
    const u = map.get(key) ?? { requests: 0, cpuMs: 0, errors: 0 }
    u.requests += r.requests
    u.cpuMs += r.cpuMs
    u.errors += r.errors
    map.set(key, u)
  }
  const billable = new Set(sites.filter(isBillable).map((s) => s.name))
  for (const g of groups.values()) {
    const data = await graphql<InvocationRows>(
      env,
      `
        query ($account: String!, $scripts: [String!], $since: Time!, $until: Time!) {
          viewer {
            accounts(filter: { accountTag: $account }) {
              workersInvocationsAdaptive(
                limit: 10000
                filter: { scriptName_in: $scripts, datetime_geq: $since, datetime_lt: $until }
              ) {
                dimensions {
                  scriptName
                  date
                }
                sum {
                  requests
                  errors
                  cpuTimeUs
                }
              }
            }
          }
        }
      `,
      {
        account: env.ACCOUNT_ID,
        scripts: [...g.scripts.keys()],
        since: g.from.toISOString(),
        until: g.to.toISOString()
      }
    )
    for (const row of data?.viewer?.accounts?.[0]?.workersInvocationsAdaptive ?? []) {
      const site = g.scripts.get(row.dimensions.scriptName)
      if (!site) continue
      const r = {
        requests: row.sum.requests,
        cpuMs: row.sum.cpuTimeUs / 1000,
        errors: row.sum.errors
      }
      add(bySite, site, r)
      if (billable.has(site)) add(daily, row.dimensions.date, r)
    }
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

const total = (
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

/* ---------- what each owner ran ---------- */

// Usage counts every server script an owner ran in the month, for the times they ran it:
// `used:<owner>:<month>:<script>` holds [{from, to?}], opened at each publish with server
// code and closed when the site is deleted. Deleting before the bill (or renaming to start a
// fresh total) changes nothing, and a name taken by someone else later in the month is split
// between the two owners by time, never billed to the wrong one.

const usedKey = (owner: number, month: string, script: string): string =>
  `used:${owner}:${month}:${script}`

interface StoredWindow {
  from: string
  to?: string
}

/** Stored windows; records written before windows existed ('1') cover the whole month. */
function parseWindows(value: string | null, month: string): StoredWindow[] {
  if (!value) return []
  const whole = [{ from: monthRange(month).start.toISOString() }]
  if (value === '1') return whole
  try {
    const list = JSON.parse(value) as unknown
    if (Array.isArray(list)) {
      const ok = list.filter(
        (w): w is StoredWindow =>
          !!w && typeof w.from === 'string' && (w.to === undefined || typeof w.to === 'string')
      )
      if (ok.length) return ok
    }
  } catch {
    // unreadable: fall through
  }
  return whole
}

async function keysWith(env: { SITES: KVNamespace }, prefix: string): Promise<string[]> {
  const names: string[] = []
  let cursor: string | undefined
  do {
    const page = await env.SITES.list({ prefix, cursor })
    names.push(...page.keys.map((k) => k.name))
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor)
  return names
}

// Kept past the month so the bill on the 1st still sees it.
const usedExpiration = (month: string): number =>
  Math.floor(monthRange(month).end.getTime() / 1000) + 70 * 86_400

/**
 * When a script with no record yet this month started running for the owner: since the site
 * went live if that was this month, else the 1st. A site published last month and still up
 * has been running all along, so republishing or deleting it mid-month counts from the 1st.
 */
function firstFrom(month: string, now: Date, runningSince?: string | Date): Date {
  if (runningSince === undefined) return now
  const since = new Date(runningSince).getTime()
  const start = monthRange(month).start.getTime()
  return new Date(Number.isFinite(since) ? Math.min(now.getTime(), Math.max(start, since)) : start)
}

/**
 * Remembers that the owner started running server code under this script name. Pass when the
 * site went live (`runningSince`) for a site that was already up; leave it out for new code.
 */
export async function recordScriptUse(
  env: { SITES: KVNamespace },
  owner: number,
  script: string,
  now = new Date(),
  runningSince?: string | Date
): Promise<void> {
  const month = monthOf(now)
  const key = usedKey(owner, month, script)
  const windows = parseWindows(await env.SITES.get(key), month)
  const last = windows[windows.length - 1]
  if (last && !last.to) return // already running
  windows.push({ from: (windows.length ? now : firstFrom(month, now, runningSince)).toISOString() })
  await env.SITES.put(key, JSON.stringify(windows), { expiration: usedExpiration(month) })
}

/**
 * The owner stopped running this script (the site was deleted): closes the open window. A
 * site still running with no record this month (`runningSince` given) gets one from the 1st.
 */
export async function endScriptUse(
  env: { SITES: KVNamespace },
  owner: number,
  script: string,
  now = new Date(),
  runningSince?: string | Date
): Promise<void> {
  const month = monthOf(now)
  const key = usedKey(owner, month, script)
  const windows = parseWindows(await env.SITES.get(key), month)
  if (!windows.length) {
    if (runningSince === undefined) return
    windows.push({ from: firstFrom(month, now, runningSince).toISOString() })
  }
  const last = windows[windows.length - 1]
  if (last.to) return
  last.to = now.toISOString()
  await env.SITES.put(key, JSON.stringify(windows), { expiration: usedExpiration(month) })
}

/** Undoes a window opened for an upload that then failed or was refused. */
export async function dropScriptUse(
  env: { SITES: KVNamespace },
  owner: number,
  script: string,
  opened: string,
  now = new Date()
): Promise<void> {
  const month = monthOf(now)
  const key = usedKey(owner, month, script)
  const value = await env.SITES.get(key)
  if (!value) return
  const windows = parseWindows(value, month)
  const last = windows[windows.length - 1]
  if (!last || last.to || last.from !== opened) return
  windows.pop()
  if (windows.length)
    await env.SITES.put(key, JSON.stringify(windows), { expiration: usedExpiration(month) })
  else await env.SITES.delete(key)
}

/** The open window's start, if the script is running this month. */
export async function openScriptUse(
  env: { SITES: KVNamespace },
  owner: number,
  script: string,
  now = new Date()
): Promise<string | null> {
  const month = monthOf(now)
  const last = parseWindows(await env.SITES.get(usedKey(owner, month, script)), month).at(-1)
  return last && !last.to ? last.from : null
}

/** Owners who ran server code in a month, whether or not they still have sites. */
async function ownersWhoRan(env: { SITES: KVNamespace }, month: string): Promise<number[]> {
  const owners = new Set<number>()
  for (const k of await keysWith(env, 'used:')) {
    const [, owner, m] = k.split(':')
    if (m === month) owners.add(Number(owner))
  }
  return [...owners].filter((n) => Number.isFinite(n))
}

const toWindow = (w: StoredWindow): UseWindow => ({
  from: new Date(w.from),
  to: w.to ? new Date(w.to) : null
})

/**
 * What to measure for an owner's month: their sites, plus scripts they ran server code under
 * that month and have since deleted, each limited to the times this owner ran it. Sites with
 * no record count from when they were created (or the 1st).
 */
export async function measuredSites(
  env: { SITES: KVNamespace },
  owner: number,
  live: SiteRecord[],
  month: string
): Promise<MeasuredSite[]> {
  const start = monthRange(month).start
  const ran = new Map<string, UseWindow[]>()
  for (const k of await keysWith(env, `used:${owner}:${month}:`))
    ran.set(
      k.split(':').slice(3).join(':'),
      parseWindows(await env.SITES.get(k), month).map(toWindow)
    )
  const sites: MeasuredSite[] = live.map((s) => {
    const windows = ran.get(s.name)
    if (windows) return { ...s, serverBytes: isBillable(s) ? s.serverBytes : 1, windows }
    const created = Date.parse(s.createdAt)
    const from = Number.isFinite(created) && created > start.getTime() ? new Date(created) : start
    return { ...s, windows: [{ from, to: null }] }
  })
  for (const [script, windows] of ran) {
    if (live.some((s) => s.name === script)) continue
    sites.push({
      name: script,
      owner,
      ownerLogin: '',
      projectId: null,
      serverBytes: 1,
      createdAt: '',
      updatedAt: '',
      windows
    })
  }
  return sites
}

/* ---------- spending limit (Pro) ---------- */

const capKey = (owner: number): string => `cap:${owner}`

/** The most a Pro customer wants to pay on top of the plan each month, in cents; null = no limit. */
export async function spendingCap(
  env: { SITES: KVNamespace },
  owner: number
): Promise<number | null> {
  const v = await env.SITES.get(capKey(owner))
  return v === null ? null : Number(v)
}

export async function setSpendingCap(
  env: UsageEnv,
  owner: number,
  cents: number | null,
  now = new Date()
): Promise<void> {
  if (cents === null) await env.SITES.delete(capKey(owner))
  else await env.SITES.put(capKey(owner), String(cents))
  // Raised or removed: sites paused by the old limit come back if they're now under it.
  const month = monthOf(now)
  const sites = await sitesOf(env, owner)
  const flagged = (await pausedOwner(env, owner, month)) === 'cap'
  if (!flagged && !sites.some((s) => s.pausedFor === 'cap' && s.paused === month)) return
  const measured = await measuredSites(env, owner, sites, month)
  const r = monthRange(month)
  const { bySite } = await measure(env, measured, r.start, now)
  const extra = costOf('pro', total(bySite, measured)).cents
  if (cents === null || extra < cents) {
    for (const s of sites.filter((x) => x.pausedFor === 'cap')) await resumeSite(env, s)
    if (flagged) await env.SITES.delete(overKey(owner, month))
  }
}

/* ---------- pausing and resuming ---------- */

// Besides pausing each site, the owner is marked as over for the month, so no other way
// of publishing (a new name, or deleting and publishing again) brings server code back.
const overKey = (owner: number, month: string): string => `over:${owner}:${month}`

/** Why the owner's server code is paused this month, if it is. */
export async function pausedOwner(
  env: { SITES: KVNamespace },
  owner: number,
  month: string
): Promise<PauseReason | null> {
  return (await env.SITES.get(overKey(owner, month))) as PauseReason | null
}

/** Brings back sites whose pause no longer applies: a new month, or Pro for free-plan pauses. */
export async function resumeSites(
  env: UsageEnv,
  owner: number,
  plan: Plan,
  now = new Date()
): Promise<void> {
  for (const s of await sitesOf(env, owner)) {
    if (!s.paused) continue
    // A spending-limit pause lasts the month (or until the limit is raised); a free-plan
    // pause lasts the month unless the owner moves to Pro.
    const stillApplies = s.paused === monthOf(now) && (s.pausedFor === 'cap' || plan === 'free')
    if (!stillApplies) await resumeSite(env, s)
  }
  if (plan === 'pro' && (await pausedOwner(env, owner, monthOf(now))) === 'free')
    await env.SITES.delete(overKey(owner, monthOf(now)))
}

async function pauseServerSites(
  env: UsageEnv,
  owner: number,
  sites: SiteRecord[],
  reason: PauseReason,
  now: Date
): Promise<string[]> {
  const month = monthOf(now)
  // Until the end of the month (a day's margin for the clock).
  const expiration = Math.floor(monthRange(month).end.getTime() / 1000) + 86_400
  await env.SITES.put(overKey(owner, month), reason, { expiration })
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
  monthRange(month).start.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  })

/** Adds last month's extra usage to the owner's next invoice, once. */
async function billMonth(
  env: UsageEnv,
  owner: number,
  month: string,
  used: { requests: number; cpuMs: number }
): Promise<void> {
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
      await stripe(
        env,
        'POST',
        '/invoiceitems',
        {
          customer,
          currency: 'usd',
          amount: l.cents,
          description: `${label}, ${monthName(month)}: ${fmtMillions(l.extra)}${kind === 'cpu' ? ' ms' : ''} over the ${fmtMillions(l.included)}${kind === 'cpu' ? ' ms' : ''} included, at $${(l.pricePerMillion / 100).toFixed(2)} per million`,
          discountable: false,
          'metadata[forge_month]': month,
          'metadata[forge_kind]': kind
        },
        `forge-usage-${owner}-${month}-${kind}`
      )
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
  const resets = monthRange(month).end.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC'
  })
  const a = ALLOWANCE[plan]
  const share = Math.max(used.requests / a.requests, used.cpuMs / a.cpuMs)
  const lines = `Server requests: ${Math.round(used.requests).toLocaleString('en-US')} of ${a.requests.toLocaleString('en-US')} included (${pct(used.requests, a.requests)}%)\nServer time: ${Math.round(used.cpuMs).toLocaleString('en-US')} ms of ${a.cpuMs.toLocaleString('en-US')} ms included (${pct(used.cpuMs, a.cpuMs)}%)`

  if (plan === 'free' && share > 1) {
    const paused = await pauseServerSites(env, owner, sites, 'free', now)
    if (paused.length)
      await sendAlert(
        env,
        owner,
        month,
        'paused',
        'Your Forge sites are paused until next month',
        `Your sites used this month's free server allowance, so these sites are paused until ${resets}: ${paused.join(', ')}.\nVisitors see a "taking a short break" page. You haven't been charged anything.\n\n${lines}\n\nUpgrade to Forge Pro to bring them back right away; Pro includes 20 times more.`
      )
    return
  }
  if (plan === 'pro') {
    const bill = costOf('pro', used)
    const cap = await spendingCap(env, owner)
    if (cap !== null && bill.cents >= cap) {
      const paused = await pauseServerSites(env, owner, sites, 'cap', now)
      if (paused.length)
        await sendAlert(
          env,
          owner,
          month,
          'cap',
          'Your Forge spending limit was reached',
          `Extra usage this month reached your limit of ${money(cap)}, so these sites are paused until ${resets}: ${paused.join(', ')}.\nYou won't be charged more than ${money(cap)} on top of your plan.\n\n${lines}\n\nTo bring them back now, raise or remove the limit in Forge.`
        )
      return
    }
    if (share > 1) {
      await sendAlert(
        env,
        owner,
        month,
        'over',
        'Your Forge sites went over the Pro allowance',
        `Your sites have used more than Forge Pro includes this month. Extra usage so far: ${money(bill.cents)}, added to your next invoice as its own line.\n\n${lines}\n\nPrices above the allowance: $1.00 per extra million requests, $0.05 per extra million ms.${cap === null ? '\nYou can set a monthly spending limit in Forge so it never goes above an amount you choose.' : ''}`
      )
      return
    }
  }
  if (share >= 0.8)
    await sendAlert(
      env,
      owner,
      month,
      'near',
      `Your Forge sites have used ${Math.round(share * 100)}% of this month's allowance`,
      `A heads-up: your sites have used ${Math.round(share * 100)}% of what your ${plan === 'pro' ? 'Pro' : 'free'} plan includes this month. It starts again on ${resets}.\n\n${lines}\n\n${plan === 'pro' ? 'Above the allowance, extra usage is added to your next invoice ($1.00 per extra million requests, $0.05 per extra million ms).' : 'If it goes over, sites with server code pause until next month. You will never be charged on the free plan.'}`
    )
}

/** The daily job (cron): bill Pro's extra on the 1st, resume what no longer needs pausing, then check this month. */
export async function dailyUsageJob(env: UsageEnv, now = new Date()): Promise<void> {
  const firstOfMonth = now.getUTCDate() === 1
  const month = monthOf(now)
  const lastMonth = monthOf(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)))
  // Owners with sites, and owners who ran server code and have deleted every site since.
  const owners = new Set([
    ...(await allOwners(env)),
    ...(await ownersWhoRan(env, month)),
    ...(firstOfMonth ? await ownersWhoRan(env, lastMonth) : [])
  ])
  // Pro's sites beyond the included ones: billed on last month's highest count, and the
  // count kept up to date for owners who didn't publish anything this month.
  if (firstOfMonth)
    for (const owner of await ownersWithPeak(env, lastMonth))
      await billExtraSites(env, owner, lastMonth).catch((e) =>
        console.log(`extra sites bill failed for ${owner}:`, (e as Error).message)
      )
  for (const owner of owners) {
    try {
      await notePeakSites(env, owner, now)
      let sites = await sitesOf(env, owner)
      const last = firstOfMonth ? await measuredSites(env, owner, sites, lastMonth) : []
      if (
        !(await measuredSites(env, owner, sites, month)).some(isBillable) &&
        !last.some(isBillable)
      )
        continue
      const { plan } = await planFor(env, { id: owner, login: '' }, true)
      if (firstOfMonth && plan === 'pro' && last.some(isBillable)) {
        const r = monthRange(lastMonth)
        const { bySite } = await measure(env, last, r.start, r.end)
        await billMonth(env, owner, lastMonth, total(bySite, last))
      }
      await resumeSites(env, owner, plan, now)
      sites = await sitesOf(env, owner)
      const measured = await measuredSites(env, owner, sites, month)
      const r = monthRange(month)
      const { bySite } = await measure(env, measured, r.start, now)
      await checkMonth(env, owner, plan, sites, total(bySite, measured), now)
    } catch (e) {
      console.log(`usage job failed for ${owner}:`, (e as Error).message)
    }
  }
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
) {
  const ran = Math.max(1 / 24, (now.getTime() - since.getTime()) / 86_400_000)
  const span = (end.getTime() - since.getTime()) / 86_400_000
  return { requests: (used.requests / ran) * span, cpuMs: (used.cpuMs / ran) * span }
}

/** This month so far, the estimate for the whole month, per site and per day. */
export async function usageReport(
  env: UsageEnv,
  owner: { id: number; login: string },
  now = new Date()
) {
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
