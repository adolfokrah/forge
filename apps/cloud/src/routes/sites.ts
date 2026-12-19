// The caller's sites: listing them, checking a name, and taking a site offline.

import { HttpError } from '../cf'
import type { App } from '../env'
import { checkName, siteUrl } from '../names'
import { removeSite } from '../publish'
import { getSite, indexedSites, type SiteRecord } from '../sites'

/** Registers the site list and name check routes (signed in). */
export function siteRoutes(app: App): void {
  app.get('/v1/sites', async (c) => {
    const user = c.get('user')
    const sites = await indexedSites(c.env, user.id)
    return c.json({
      sites: sites
        // An index key left behind by a name that changed hands isn't theirs any more.
        .filter((s): s is SiteRecord => s?.owner === user.id)
        .map((s) => ({ ...s, url: siteUrl(s.name, c.env) }))
    })
  })

  app.get('/v1/names/:name', async (c) => {
    const name = c.req.param('name')
    const site = await getSite(c.env, name)
    const mine = site?.owner === c.get('user').id
    // A reserved or old-style name stays usable by the site's own owner.
    const problem = mine ? null : checkName(name)
    if (problem) return c.json({ available: false, mine: false, reason: problem })
    return c.json({
      available: !site || mine,
      mine,
      reason: site && !mine ? 'Taken' : null,
      url: siteUrl(name, c.env)
    })
  })
}

/** Registers DELETE /v1/sites/:name (signed in). */
export function siteRemovalRoute(app: App): void {
  /** Take a site offline and free its name. */
  app.delete('/v1/sites/:name', async (c) => {
    const user = c.get('user')
    const name = c.req.param('name')
    const site = await getSite(c.env, name)
    if (!site) return c.json({ ok: true })
    if (site.owner !== user.id) throw new HttpError(403, 'That site belongs to someone else.')
    await removeSite(c.env, user, name, site)
    return c.json({ ok: true })
  })
}
