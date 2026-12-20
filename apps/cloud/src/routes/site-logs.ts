// A site's kept log (Workers Logs): the last days of requests and console lines.

import { HttpError } from '../cf'
import type { App } from '../env'
import { workerName } from '../names'
import { MAX_EVENTS, RETENTION_MS, siteLogs } from '../site-logs'
import { ownedSite } from './owned-site'

/** Registers GET /v1/sites/:name/logs?from=&to=&limit= (signed in; times in Unix ms). */
export function siteLogRoutes(app: App): void {
  app.get('/v1/sites/:name/logs', async (c) => {
    const site = await ownedSite(c, c.req.param('name'))
    const now = Date.now()
    const to = Math.min(now, Number(c.req.query('to')) || now)
    // Only this record's time: a name freed and published again keeps its script name, and
    // Cloudflare keeps the last owner's log lines under it for days.
    const since = Math.max(now - RETENTION_MS, Date.parse(site.createdAt) || 0)
    const from = Math.max(since, Number(c.req.query('from')) || to - 3_600_000)
    if (from >= to) throw new HttpError(400, 'The time range is empty.')
    const limit = Math.min(MAX_EVENTS, Math.max(1, Number(c.req.query('limit')) || MAX_EVENTS))
    return c.json(await siteLogs(c.env, workerName(site.name), from, to, limit))
  })
}
