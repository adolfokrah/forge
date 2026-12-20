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

/** Puts the owner's pending lines on an invoice now; Stripe then charges their saved card. */
export async function invoicePending(env: BillingEnv, owner: number, month: string): Promise<void> {
  const customer = await customerFor(env, { id: owner, login: '' }, false)
  if (!customer) return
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
    `forge-final-${owner}-${month}`
  )
}
