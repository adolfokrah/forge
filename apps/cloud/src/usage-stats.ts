// How many people use Forge. Each installed copy sends one anonymous heartbeat a day (a
// random install id it made itself, the Forge version, the OS and whether an AI is set up)
// unless the person turned "Send anonymous usage stats" off. Rows hold no IP address, no
// user agent, no name and nothing about anyone's projects. Forge's admins see the totals.

import { z } from 'zod'
import { customerFor, stripe, type BillingEnv } from './billing'
import { allOwners } from './sites'

export const USAGE_DATASET = 'forge_usage'

/** At most this many heartbeats a day from one network, so one person can't flood the counts. */
export const HEARTBEATS_PER_NETWORK = 50

export const Heartbeat = z
  .object({
    id: z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/),
    version: z.string().regex(/^\d{1,3}\.\d{1,3}\.\d{1,4}(?:-[0-9A-Za-z.-]{1,40})?$/),
    os: z.enum(['mac', 'windows', 'linux']),
    arch: z.enum(['arm64', 'x64', 'ia32', 'arm']),
    aiReady: z.boolean(),
    agent: z.enum(['claude', 'codex']).nullable(),
    published: z.boolean()
  })
  .strict()

export type HeartbeatBody = z.infer<typeof Heartbeat>

interface UsageBinding {
  writeDataPoint(point: { indexes?: string[]; blobs?: string[]; doubles?: number[] }): void
}

export interface HeartbeatEnv {
  SITES: KVNamespace
  VISIT_SALT: string
  FORGE_USAGE?: UsageBinding
}

const dayOf = (d: Date): string => d.toISOString().slice(0, 10)

async function sha256(text: string): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
  return Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Counts one heartbeat: once per install per UTC day, and at most HEARTBEATS_PER_NETWORK a
 * day from one network. Only a hash of the network address (with a secret and the day) is
 * kept, for two days, to apply that limit; the address itself is never stored.
 * Returns whether a row was written.
 */
export async function recordHeartbeat(
  env: HeartbeatEnv,
  beat: HeartbeatBody,
  meta: { ip: string; country: string },
  now = new Date()
): Promise<boolean> {
  if (!env.FORGE_USAGE) return false
  const day = dayOf(now)
  const seenKey = `hb:${day}:${beat.id}`
  if (await env.SITES.get(seenKey)) return false
  const netKey = `hbnet:${day}:${await sha256(`${env.VISIT_SALT}:${day}:${meta.ip}`)}`
  const fromNet = Number((await env.SITES.get(netKey)) ?? 0)
  if (fromNet >= HEARTBEATS_PER_NETWORK) return false
  await env.SITES.put(seenKey, '1', { expirationTtl: 2 * 86_400 })
  await env.SITES.put(netKey, String(fromNet + 1), { expirationTtl: 2 * 86_400 })
  env.FORGE_USAGE.writeDataPoint({
    indexes: [beat.id],
    blobs: [
      beat.version,
      beat.os,
      beat.arch,
      beat.agent ?? '',
      beat.aiReady ? '1' : '0',
      beat.published ? '1' : '0',
      meta.country.slice(0, 2) || 'XX'
    ],
    doubles: [1]
  })
  return true
}

/** Analytics Engine SQL for the admin stats, over the last `days` days. */
export function usageQueries(days: number): Record<string, string> {
  const d = Math.min(Math.max(Math.floor(days) || 30, 1), 90)
  // Copies run from source (`pnpm dev` with FORGE_STATS_DEV=1) send "<version>-dev": not users.
  // Released 0.1.4 had no heartbeat, so its rows came from such a copy before it was marked.
  const since = (n: number): string =>
    `WHERE timestamp > NOW() - INTERVAL '${n}' DAY AND blob1 NOT LIKE '%-dev%' AND blob1 != '0.1.4'`
  const spread = (blob: string): string =>
    `SELECT ${blob} AS key, count(DISTINCT index1) AS count FROM ${USAGE_DATASET} ${since(d)} GROUP BY key ORDER BY count DESC LIMIT 50`
  const active = (n: number): string =>
    `SELECT 'all' AS key, count(DISTINCT index1) AS count FROM ${USAGE_DATASET} ${since(n)}`
  return {
    daily: `SELECT toStartOfDay(timestamp) AS key, count(DISTINCT index1) AS count FROM ${USAGE_DATASET} ${since(d)} GROUP BY key ORDER BY key`,
    range: active(d),
    today: active(1),
    week: active(7),
    month: active(30),
    // Each install's first heartbeat in the last 90 days: its "new install" day.
    firstSeen: `SELECT index1 AS key, min(timestamp) AS count FROM ${USAGE_DATASET} ${since(90)} GROUP BY key LIMIT 10000`,
    versions: spread('blob1'),
    os: spread('blob2'),
    agents: spread('blob4'),
    aiReady: spread('blob5'),
    published: spread('blob6'),
    countries: spread('blob7')
  }
}

export interface Row {
  key: string
  count: number
}

/** New installs per day from each install's first-seen time, for the last `days` days. */
export function newInstallsByDay(
  firstSeen: { key: string; count: string | number }[],
  days: number,
  now = new Date()
): Row[] {
  const from = now.getTime() - days * 86_400_000
  const byDay = new Map<string, number>()
  for (const r of firstSeen) {
    // Analytics Engine returns timestamps as "YYYY-MM-DD HH:MM:SS" (UTC).
    const t = Date.parse(
      String(r.count).replace(' ', 'T') + (String(r.count).endsWith('Z') ? '' : 'Z')
    )
    if (!Number.isFinite(t) || t < from) continue
    const day = new Date(t).toISOString().slice(0, 10)
    byDay.set(day, (byDay.get(day) ?? 0) + 1)
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => ({ key, count }))
}

/** The share (0–100) of installs whose value was '1', from a "1"/"0" spread. */
export function percentYes(rows: Row[]): number | null {
  const yes = rows.find((r) => r.key === '1')?.count ?? 0
  const no = rows.find((r) => r.key === '0')?.count ?? 0
  return yes + no ? Math.round((yes / (yes + no)) * 100) : null
}

export interface MoneyStats {
  proCustomers: number
  /** Monthly recurring revenue, in cents (yearly prices count as a twelfth). */
  mrr: number
  /** Paid invoices this month (UTC), in cents. */
  revenueThisMonth: number
  /** Paid invoices created in the selected range, in cents. */
  revenueInRange: number
  currency: string
}

const moneyKey = (days: number): string => `admin:money:${days}`

interface StripeList<T> {
  data: T[]
  has_more: boolean
}

/**
 * Pro customers, MRR and this month's revenue, from Stripe. Totals only: no customer
 * names, emails or ids leave this function. Cached for ten minutes.
 */
export async function moneyStats(
  env: BillingEnv,
  now = new Date(),
  days = 30
): Promise<MoneyStats> {
  const hit = await env.SITES.get<MoneyStats>(moneyKey(days), 'json')
  if (hit) return hit
  const customers = new Set<string>()
  let mrr = 0
  let currency = 'usd'
  let after: string | undefined
  for (let page = 0; page < 20; page++) {
    const list: StripeList<{
      id: string
      customer: string
      items: {
        data: {
          quantity?: number
          price: {
            unit_amount: number | null
            currency: string
            recurring: { interval: string; interval_count: number } | null
          }
        }[]
      }
    }> = await stripe(env, 'GET', '/subscriptions', {
      status: 'active',
      limit: 100,
      starting_after: after
    })
    for (const s of list.data) {
      customers.add(s.customer)
      for (const item of s.items.data) {
        const p = item.price
        if (!p.recurring || p.unit_amount === null) continue
        currency = p.currency
        const months =
          p.recurring.interval === 'year'
            ? 12 * p.recurring.interval_count
            : p.recurring.interval === 'month'
              ? p.recurring.interval_count
              : 0
        if (months) mrr += Math.round((p.unit_amount * (item.quantity ?? 1)) / months)
      }
    }
    if (!list.has_more || !list.data.length) break
    after = list.data[list.data.length - 1].id
  }
  const monthStart = Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) / 1000)
  const rangeStart = Math.floor(now.getTime() / 1000) - days * 86_400
  // One pass from the earlier of the two starts covers both totals.
  let revenue = 0
  let revenueInRange = 0
  after = undefined
  for (let page = 0; page < 20; page++) {
    const list: StripeList<{ id: string; amount_paid: number; created: number }> = await stripe(
      env,
      'GET',
      '/invoices',
      {
        status: 'paid',
        'created[gte]': Math.min(monthStart, rangeStart),
        limit: 100,
        starting_after: after
      }
    )
    for (const inv of list.data) {
      if (inv.created >= monthStart) revenue += inv.amount_paid
      if (inv.created >= rangeStart) revenueInRange += inv.amount_paid
    }
    if (!list.has_more || !list.data.length) break
    after = list.data[list.data.length - 1].id
  }
  const out: MoneyStats = {
    proCustomers: customers.size,
    mrr,
    revenueThisMonth: revenue,
    revenueInRange,
    currency
  }
  await env.SITES.put(moneyKey(days), JSON.stringify(out), { expirationTtl: 600 })
  // Which Stripe customers are on Pro, for the plan split (kept with the totals, never returned).
  await env.SITES.put('admin:pro-customers', JSON.stringify([...customers]), {
    expirationTtl: 600
  })
  return out
}

export interface HostingStats {
  /** Live sites now, and how many of them were first published in the range. */
  sites: number
  newSites: number
  /** Accounts with at least one live site, split by plan. */
  publishers: number
  pro: number
  free: number
  /** Custom domains connected now (claims still being checked don't count). */
  domains: number
}

async function listKeys(kv: KVNamespace, prefix: string): Promise<string[]> {
  const names: string[] = []
  let cursor: string | undefined
  do {
    const page = await kv.list({ prefix, cursor })
    names.push(...page.keys.map((k) => k.name))
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor)
  return names
}

/**
 * Sites, publishers by plan and connected domains, as totals only. A publisher counts as
 * Pro when their Stripe customer has an active subscription (from moneyStats, which must
 * run first). Cached for five minutes per range.
 */
export async function hostingStats(
  env: BillingEnv,
  days: number,
  now = new Date()
): Promise<HostingStats> {
  const cacheKey = `admin:hosting:${days}`
  const hit = await env.SITES.get<HostingStats>(cacheKey, 'json')
  if (hit) return hit
  const siteKeys = await listKeys(env.SITES, 'site:')
  const records = (
    await Promise.all(
      siteKeys.map((k) => env.SITES.get<{ owner: number; createdAt?: string }>(k, 'json'))
    )
  ).filter((r): r is { owner: number; createdAt?: string } => !!r && Number.isFinite(r.owner))
  const from = now.getTime() - days * 86_400_000
  const owners = [...new Set(records.map((r) => r.owner))]
  const proCustomers = new Set((await env.SITES.get<string[]>('admin:pro-customers', 'json')) ?? [])
  const customers = await Promise.all(
    owners.map((id) => customerFor(env, { id, login: '' }, false).catch(() => null))
  )
  const pro = customers.filter((c) => c && proCustomers.has(c)).length
  const out: HostingStats = {
    sites: records.length,
    newSites: records.filter((r) => r.createdAt && Date.parse(r.createdAt) >= from).length,
    publishers: owners.length,
    pro,
    free: owners.length - pro,
    domains: (await listKeys(env.SITES, 'domain:')).length
  }
  await env.SITES.put(cacheKey, JSON.stringify(out), { expirationTtl: 300 })
  return out
}

/** How many people have at least one published site. */
export async function publisherCount(env: { SITES: KVNamespace }): Promise<number> {
  return (await allOwners(env)).length
}

/** Whether this GitHub account is one of Forge's admins (ADMIN_GITHUB_IDS). */
export function isAdmin(env: { ADMIN_GITHUB_IDS?: string }, userId: number): boolean {
  return (env.ADMIN_GITHUB_IDS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .includes(String(userId))
}
