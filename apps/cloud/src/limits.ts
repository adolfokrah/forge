// How many sites and custom domains an account has, against what its plan allows, and
// billing Pro's sites beyond the included ones. A plan change never removes anything:
// someone who moves from Pro back to Free keeps their sites and domains running, but
// can't publish a new site or add a domain until they're within Free's limits.

import {
  customerFor,
  EXTRA_SITE_CENTS,
  LIMITS,
  stripe,
  type BillingEnv,
  type Plan
} from './billing'
import { HttpError } from './cf'
import { domainUnits } from './domains'
import { takeSlot, type OwnersEnv } from './owner-gate'
import { sitesOf } from './sites'

const peakKey = (month: string, owner: number): string => `peak-sites:${month}:${owner}`
const monthOf = (d: Date): string => d.toISOString().slice(0, 7)

const overFree = (): HttpError =>
  new HttpError(
    402,
    `Forge Free hosts ${LIMITS.free.sites} site. Upgrade to Pro to host up to ${LIMITS.pro.sites} (more for $${(EXTRA_SITE_CENTS / 100).toFixed(2)}/month each).`,
    'upgrade'
  )

/**
 * Throws when a new site would go over the plan (Pro goes over and pays per extra site).
 * An early answer only: two publishes at once can both pass it. holdNewSite decides.
 */
export async function checkNewSite(env: BillingEnv, owner: number, plan: Plan): Promise<void> {
  if (plan === 'pro') return
  const sites = await sitesOf(env, owner)
  if (sites.length >= LIMITS.free.sites) throw overFree()
}

/**
 * Takes one of the owner's site slots for a new site, or throws when the plan has no room.
 * The owner's gate counts the slots, so publishes sent at once can't all fit under the
 * limit. Pro takes a slot too (with no limit), so the count is right after a move to Free.
 */
export async function holdNewSite(
  env: BillingEnv & OwnersEnv,
  owner: number,
  name: string,
  plan: Plan,
  /** This publish, so only it can give the slot back if it fails. */
  holder: string
): Promise<void> {
  const live = (await sitesOf(env, owner)).map((s) => s.name)
  const max = plan === 'pro' ? null : LIMITS.free.sites
  const answer = await takeSlot(env, owner, name, max, live, holder)
  if (answer === 'full') throw overFree()
  if (answer === 'busy')
    throw new HttpError(
      409,
      `${name} is already being published. Wait for it to finish, then try again.`,
      'busy'
    )
}

/** Remembers the most sites the owner had live this month (deleting one doesn't lower it). */
export async function notePeakSites(
  env: BillingEnv,
  owner: number,
  now = new Date()
): Promise<void> {
  const count = (await sitesOf(env, owner)).length
  const key = peakKey(monthOf(now), owner)
  const before = Number((await env.SITES.get(key)) ?? 0)
  if (count > before) await env.SITES.put(key, String(count), { expirationTtl: 100 * 86_400 })
}

/** Custom domains across all the owner's sites (a bare domain and its www count once). */
export async function domainCount(env: BillingEnv, owner: number): Promise<number> {
  return (await sitesOf(env, owner)).reduce((n, s) => n + domainUnits(s.domains ?? []), 0)
}

/** Sites and domains used against the plan, for the app's plan and billing pages. */
export async function planUsage(env: BillingEnv, owner: number, plan: Plan) {
  const sites = await sitesOf(env, owner)
  return {
    sites: { used: sites.length, included: LIMITS[plan].sites, extraPrice: EXTRA_SITE_CENTS },
    // Domains are per site, so the account's allowance grows with its sites.
    domains: {
      used: sites.reduce((n, s) => n + domainUnits(s.domains ?? []), 0),
      included: LIMITS[plan].domains * sites.length
    }
  }
}

/**
 * This month's extra Pro sites so far: the most sites live at once this month, how many of
 * those are beyond Pro's included ones, and what they add to the next invoice.
 */
export async function extraSitesThisMonth(
  env: BillingEnv,
  owner: number,
  plan: Plan,
  now = new Date()
): Promise<{ peak: number; billable: number; cents: number }> {
  const recorded = Number((await env.SITES.get(peakKey(monthOf(now), owner))) ?? 0)
  const peak = Math.max(recorded, (await sitesOf(env, owner)).length)
  const billable = plan === 'pro' ? Math.max(0, peak - LIMITS.pro.sites) : 0
  return { peak, billable, cents: billable * EXTRA_SITE_CENTS }
}

/** Owners who had sites live in a month (from the peak records). */
export async function ownersWithPeak(env: BillingEnv, month: string): Promise<number[]> {
  const owners: number[] = []
  let cursor: string | undefined
  do {
    const page = await env.SITES.list({ prefix: `peak-sites:${month}:`, cursor })
    owners.push(...page.keys.map((k) => Number(k.name.split(':')[2])))
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor)
  return owners
}

/**
 * Adds last month's extra Pro sites to the owner's next invoice, once. Only Pro pays for
 * extra sites: `onPro` says whether they were on Pro that month (asked only when there is
 * something to bill). True when a line was added.
 */
export async function billExtraSites(
  env: BillingEnv,
  owner: number,
  month: string,
  onPro: () => Promise<boolean>
): Promise<boolean> {
  const done = `billed-sites:${owner}:${month}`
  if (await env.SITES.get(done)) return false
  const peak = Number((await env.SITES.get(peakKey(month, owner))) ?? 0)
  const extra = Math.max(0, peak - LIMITS.pro.sites)
  const customer =
    extra > 0 && (await onPro()) ? await customerFor(env, { id: owner, login: '' }, false) : null
  if (customer)
    await stripe(
      env,
      'POST',
      '/invoiceitems',
      {
        customer,
        currency: 'usd',
        amount: extra * EXTRA_SITE_CENTS,
        description: `Extra sites, ${month}: ${extra} × $${(EXTRA_SITE_CENTS / 100).toFixed(2)} (${LIMITS.pro.sites} included with Pro)`,
        discountable: false,
        'metadata[forge_month]': month,
        'metadata[forge_kind]': 'sites'
      },
      `forge-sites-${owner}-${month}`
    )
  await env.SITES.put(done, '1', { expirationTtl: 400 * 86_400 })
  return !!customer
}
