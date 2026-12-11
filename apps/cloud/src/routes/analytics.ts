import { readVisits } from '../analytics-engine'
import { HttpError } from '../cf'
import type { App } from '../env'
import { getSite } from '../sites'
import { trafficRows } from '../site-traffic'
import { dailySeries } from '../traffic-series'
import { VISIT_TAGS_REQUIRED } from '../visits'

/** Registers GET /v1/sites/:name/analytics (signed in). */
export function analyticsRoutes(app: App): void {
  /** Traffic for one of the caller's sites, per day, from Cloudflare's analytics. */
  app.get('/v1/sites/:name/analytics', async (c) => {
    const user = c.get('user')
    const name = c.req.param('name')
    const site = await getSite(c.env, name)
    if (!site) throw new HttpError(404, 'That site isn’t published.')
    if (site.owner !== user.id) throw new HttpError(403, 'That site belongs to someone else.')
    const days = Math.min(30, Math.max(1, Number(c.req.query('days') ?? 7) || 7))
    const until = new Date()
    const since = new Date(until.getTime() - days * 86_400_000)
    // Only this record's time: a name freed and published again has the same script name.
    const from = new Date(Math.max(since.getTime(), Date.parse(site.createdAt) || 0))
    const rows = await trafficRows(c.env, name, from, until)
    const series = dailySeries(rows, since, days)
    // Page views by country, page, referrer and device, from the visit counter.
    const visits = await readVisits(c.env, site, days)
    // Sites last published before visits were tagged still count untagged rows, which other
    // sites' code could add to, until the cutoff; publishing again protects them.
    return c.json({
      days,
      series,
      visits,
      visitsProtected: !!site.visitTagSince,
      ...(site.visitTagSince ? {} : { visitTagPending: VISIT_TAGS_REQUIRED })
    })
  })
}
