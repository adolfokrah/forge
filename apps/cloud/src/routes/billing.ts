// The caller's hosting plan: Pro, usage, spending limit and Stripe pages.

import { z } from 'zod'
import { LIMITS, checkoutUrl, invoicesFor, planFor, planOffers, portalUrl } from '../billing'
import { testAlertText, usageView } from '../billing-view'
import { sendTestAlert } from '../alerts'
import { HttpError } from '../cf'
import type { App } from '../env'
import { extraSitesThisMonth, planUsage } from '../limits'
import { sitesOf } from '../sites'
import { resumeSites, setSpendingCap, usageReport } from '../usage'

/** Registers the hosting plan and billing routes (signed in). */
export function billingRoutes(app: App): void {
  app.get('/v1/billing', async (c) => {
    const [info, plans] = await Promise.all([
      planFor(c.env, c.get('user'), c.req.query('fresh') === '1'),
      planOffers(c.env)
    ])
    // Just upgraded: bring back sites that were paused for going over the free allowance.
    if (info.plan === 'pro' && c.req.query('fresh') === '1')
      c.executionCtx.waitUntil(resumeSites(c.env, c.get('user').id, 'pro').catch(() => undefined))
    const usage = await planUsage(c.env, c.get('user').id, info.plan)
    return c.json({ ...info, limits: LIMITS, plans, ...usage })
  })

  app.post('/v1/billing/checkout', async (c) => {
    const info = await planFor(c.env, c.get('user'), true)
    if (info.plan === 'pro') throw new HttpError(409, 'You are already on Forge Pro.')
    return c.json({ url: await checkoutUrl(c.env, c.get('user'), new URL(c.req.url).origin) })
  })

  /** What the caller's sites used this month (UTC), what it costs, and their invoices. */
  app.get('/v1/billing/usage', async (c) => {
    const user = c.get('user')
    const [report, invoices, sites] = await Promise.all([
      usageReport(c.env, user),
      invoicesFor(c.env, user),
      sitesOf(c.env, user.id)
    ])
    const extraSites = await extraSitesThisMonth(c.env, user.id, report.plan)
    return c.json(usageView(report, sites, extraSites, invoices, c.env.SUBDOMAIN))
  })

  /** Pro's monthly limit on extra charges, in cents; null removes it. */
  app.put('/v1/billing/cap', async (c) => {
    const user = c.get('user')
    const body = z
      .object({ cents: z.number().int().min(0).max(1_000_000).nullable() })
      .safeParse(await c.req.json().catch(() => null))
    if (!body.success) throw new HttpError(400, 'Enter an amount in dollars, like 20.')
    if ((await planFor(c.env, user, true)).plan !== 'pro')
      throw new HttpError(
        402,
        'A spending limit is for Forge Pro: the free plan is never charged.',
        'upgrade'
      )
    await setSpendingCap(c.env, user.id, body.data.cents)
    return c.json({ ok: true })
  })

  /** Sends the caller a sample usage email, so they know what alerts look like. */
  app.post('/v1/billing/test-alert', async (c) => {
    const user = c.get('user')
    const r = await usageReport(c.env, user)
    const body = testAlertText(r)
    try {
      return c.json({ sentTo: await sendTestAlert(c.env, user.id, body) })
    } catch (e) {
      throw new HttpError(400, (e as Error).message)
    }
  })

  app.post('/v1/billing/portal', async (c) =>
    c.json({ url: await portalUrl(c.env, c.get('user'), new URL(c.req.url).origin) })
  )
}
