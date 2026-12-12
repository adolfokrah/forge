// What one of the caller's sites runs with: secret names and fingerprints, never values.

import type { App } from '../env'
import { envView } from '../site-env'
import { ownedSite } from './owned-site'

/** Registers GET /v1/sites/:name/env (signed in). */
export function siteEnvRoutes(app: App): void {
  app.get('/v1/sites/:name/env', async (c) => {
    const site = await ownedSite(c, c.req.param('name'))
    return c.json(envView(site))
  })
}
