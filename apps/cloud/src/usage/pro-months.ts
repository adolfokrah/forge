// Which months an owner was on Pro in. The bill on the 1st is for last month's use, so it
// can't ask "are they on Pro today": someone whose Pro ended before the 1st still owes the
// extra their sites ran while it lasted. With no subscription left, Stripe never puts
// pending lines on an invoice by itself, so Forge asks for one.

import { customerFor, planFor, stripe, type BillingEnv } from '../billing'
import { monthRange } from './cost'

const proKey = (owner: number, month: string): string => `pro-month:${owner}:${month}`

/** Remembers that the owner was on Pro in this month (the daily job calls it). */
export async function notePro(env: BillingEnv, owner: number, month: string): Promise<void> {
  if (await env.SITES.get(proKey(owner, month))) return
  // Kept past the month so the bill on the 1st still sees it.
  const expiration = Math.floor(monthRange(month).end.getTime() / 1000) + 70 * 86_400
  await env.SITES.put(proKey(owner, month), '1', { expiration })
}

/**
 * How a month's extra reaches the owner: on their next Pro invoice ('subscription'), on an
 * invoice Forge asks for because Pro has ended since ('invoice'), or not at all (null:
 * they were never on Pro that month, and Free is never charged).
 */
export async function billingRoute(
  env: BillingEnv,
  owner: number,
  month: string
): Promise<'subscription' | 'invoice' | null> {
  if ((await planFor(env, { id: owner, login: '' }, true)).plan === 'pro') return 'subscription'
  return (await env.SITES.get(proKey(owner, month))) ? 'invoice' : null
}

// An invoice Forge still has to ask for: kept until Stripe takes it, so a day it fails on
// is tried again by the next daily run (the lines themselves are only ever added once).
const FINAL = 'final-invoice:'
const finalKey = (owner: number, month: string): string => `${FINAL}${owner}:${month}`

export interface FinalInvoice {
  owner: number
  month: string
}

/** Notes, before the month's lines are added, that they need an invoice asked for. */
export async function needFinalInvoice(
  env: BillingEnv,
  owner: number,
  month: string
): Promise<void> {
  const expiration = Math.floor(monthRange(month).end.getTime() / 1000) + 70 * 86_400
  await env.SITES.put(finalKey(owner, month), '1', { expiration })
}

/** Every invoice still to ask for, from this run and from days it failed on. */
async function finalInvoicesDue(env: BillingEnv): Promise<FinalInvoice[]> {
  const due: FinalInvoice[] = []
  let cursor: string | undefined
  do {
    const page = await env.SITES.list({ prefix: FINAL, cursor })
    for (const k of page.keys) {
      const [owner, month] = k.name.slice(FINAL.length).split(':')
      due.push({ owner: Number(owner), month })
    }
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor)
  return due
}

/**
 * Asks Stripe for each invoice still owed and forgets the ones it took. `noted` are the
 * ones this run just noted (KV's list may not show them yet).
 */
export async function sendFinalInvoices(
  env: BillingEnv,
  noted: FinalInvoice[],
  now = new Date()
): Promise<void> {
  const due = new Map<string, FinalInvoice>()
  for (const f of [...noted, ...(await finalInvoicesDue(env))])
    due.set(finalKey(f.owner, f.month), f)
  for (const [key, { owner, month }] of due)
    try {
      await invoicePending(env, owner, month, now)
      await env.SITES.delete(key)
    } catch (e) {
      console.log(`final invoice failed for ${owner} (${month}):`, (e as Error).message)
    }
}

/**
 * Puts the owner's pending lines on an invoice now; Stripe then charges their saved card.
 * With no lines waiting (nothing was owed, or an earlier run's invoice took them) it does
 * nothing, so asking again is safe.
 */
export async function invoicePending(
  env: BillingEnv,
  owner: number,
  month: string,
  now = new Date()
): Promise<void> {
  const customer = await customerFor(env, { id: owner, login: '' }, false)
  if (!customer) return
  const waiting = await stripe<{ data: unknown[] }>(env, 'GET', '/invoiceitems', {
    customer,
    pending: true,
    limit: 1
  })
  if (!waiting.data.length) return
  await stripe(
    env,
    'POST',
    '/invoices',
    {
      customer,
      auto_advance: true,
      pending_invoice_items_behavior: 'include',
      description: `Forge hosting, extra usage in ${month}`,
      'metadata[forge_month]': month
    },
    // The day is part of the key: Stripe repeats a failed answer for a key for 24 hours.
    `forge-final-${owner}-${month}-${now.toISOString().slice(0, 10)}`
  )
}
