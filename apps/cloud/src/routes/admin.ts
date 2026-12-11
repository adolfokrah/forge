// Download and usage counts, for Forge's own admins only.

import { adminDays, updateChecksSummary, usageSummary } from '../admin-view'
import { aeRows, downloadCounts } from '../analytics-engine'
import type { App } from '../env'
import { updateChecksQueries } from '../update-checks'
import { hostingStats, isAdmin, moneyStats, publisherCount, usageQueries } from '../usage-stats'

// Anyone who isn't an admin sees the same as for a route that doesn't exist.
const notFound = { error: 'Not found.' }

/** Registers the admin routes (signed in; 404 for anyone who isn't an admin). */
export function adminRoutes(app: App): void {
  /** 204 for Forge's admins, 404 for everyone else (the app only shows Admin to admins). */
  app.get('/v1/admin/me', (c) =>
    isAdmin(c.env, c.get('user').id) ? c.body(null, 204) : c.json(notFound, 404)
  )

  app.get('/v1/admin/downloads', async (c) => {
    if (!isAdmin(c.env, c.get('user').id)) return c.json(notFound, 404)
    return c.json(await downloadCounts(c.env, adminDays(c.req.query('days'))))
  })

  /** Everything the app's Admin page shows, in one call. Totals only, read-only. */
  app.get('/v1/admin/stats', async (c) => {
    if (!isAdmin(c.env, c.get('user').id)) return c.json(notFound, 404)
    const days = adminDays(c.req.query('days'))
    const [downloads, raw, checks, publishers, money] = await Promise.all([
      downloadCounts(c.env, days),
      aeRows<{ key: string; count: string | number }>(c.env, usageQueries(days)),
      aeRows<{ key: string; count: string | number }>(c.env, updateChecksQueries(days)),
      publisherCount(c.env).catch(() => null),
      moneyStats(c.env, new Date(), days).catch(() => null)
    ])
    // After moneyStats, which knows which Stripe customers are on Pro.
    const hosting = await hostingStats(c.env, days).catch(() => null)
    return c.json({
      days,
      downloads,
      usage: usageSummary(raw, days),
      updateChecks: updateChecksSummary(checks, days),
      publishers,
      hosting,
      money
    })
  })
}
