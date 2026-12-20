// The daily usage job: bills Pro's extra, sends usage emails, pauses and resumes sites.

import { customerFor, LIMITS, stripe, type Plan } from '../billing'
import { billExtraSites, notePeakSites, ownersWithPeak } from '../limits'
import { allOwners, isBillable, sitesOf, type SiteRecord } from '../sites'
import { sendAlert } from '../alerts'
import { ALLOWANCE, costOf, monthOf, monthRange, total, type Line } from './cost'
import { measure } from './measure'
import { pauseServerSites, resumeSites } from './pausing'
import {
  billingRoute,
  needFinalInvoice,
  notePro,
  sendFinalInvoices,
  type FinalInvoice
} from './pro-months'
import { measuredSites, ownersWhoRan } from './script-use'
import { billLimit, capReached, spendingCap } from './spending-cap'
import type { UsageEnv } from './types'

const fmtMillions = (n: number): string => `${(n / 1e6).toFixed(n < 1e7 ? 2 : 1)} million`
const monthName = (month: string): string =>
  monthRange(month).start.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  })

/** Adds last month's extra usage to the owner's next invoice, once. True when lines were added. */
export async function billMonth(
  env: UsageEnv,
  owner: number,
  month: string,
  used: { requests: number; cpuMs: number }
): Promise<boolean> {
  const done = `billed:${owner}:${month}`
  if (await env.SITES.get(done)) return false
  const bill = costOf('pro', used)
  // Never more than the customer's spending limit (sites pause when it's reached), and
  // never less than what was already owed when they set it.
  const limit = await billLimit(env, owner, month)
  if (limit !== null && bill.cents > limit) {
    bill.requests.cents = Math.min(bill.requests.cents, limit)
    bill.cpuMs.cents = Math.min(bill.cpuMs.cents, limit - bill.requests.cents)
    bill.cents = limit
  }
  const customer = await customerFor(env, { id: owner, login: '' }, false)
  const lines = !!customer && bill.cents > 0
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
  return lines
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
    if (cap !== null && capReached(used, cap)) {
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
  // Owners whose Pro ended before the 1st: their lines need an invoice Forge asks for.
  // Noted before the lines are added, and kept until Stripe takes the invoice.
  const finals: FinalInvoice[] = []
  const needFinal = async (owner: number): Promise<void> => {
    await needFinalInvoice(env, owner, lastMonth)
    finals.push({ owner, month: lastMonth })
  }
  // Pro's sites beyond the included ones: billed on last month's highest count, and the
  // count kept up to date for owners who didn't publish anything this month.
  if (firstOfMonth)
    for (const owner of await ownersWithPeak(env, lastMonth))
      try {
        await billExtraSites(env, owner, lastMonth, async () => {
          const route = await billingRoute(env, owner, lastMonth)
          if (route === 'invoice') await needFinal(owner)
          return route !== null
        })
      } catch (e) {
        console.log(`extra sites bill failed for ${owner}:`, (e as Error).message)
      }
  for (const owner of owners) {
    try {
      await notePeakSites(env, owner, now)
      let sites = await sitesOf(env, owner)
      const last = firstOfMonth ? await measuredSites(env, owner, sites, lastMonth) : []
      // Plain pages cost nothing: without server code, only sites beyond Pro's included
      // ones can end up on a bill, so everyone else is done here (and Stripe isn't asked).
      const usesServer =
        (await measuredSites(env, owner, sites, month)).some(isBillable) || last.some(isBillable)
      if (!usesServer && sites.length <= LIMITS.pro.sites) continue
      // Asks Stripe afresh; 'subscription' means they are on Pro today.
      const route = await billingRoute(env, owner, firstOfMonth ? lastMonth : month)
      const plan: Plan = route === 'subscription' ? 'pro' : 'free'
      if (plan === 'pro') await notePro(env, owner, month)
      if (firstOfMonth && route && last.some(isBillable)) {
        const r = monthRange(lastMonth)
        const { bySite } = await measure(env, last, r.start, r.end)
        if (route === 'invoice') await needFinal(owner)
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
  await sendFinalInvoices(env, finals, now).catch((e) =>
    console.log('final invoices failed:', (e as Error).message)
  )
}
