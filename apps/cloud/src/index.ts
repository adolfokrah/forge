import { Hono } from 'hono'
import type { AppEnv, Env } from './env'
import { requireGitHubUser } from './github-auth'
import { adminRoutes } from './routes/admin'
import { analyticsRoutes } from './routes/analytics'
import { billingRoutes } from './routes/billing'
import { deployRoutes } from './routes/deploy'
import { domainRoutes } from './routes/domains'
import { handleError } from './routes/errors'
import { publicRoutes } from './routes/public'
import { siteEnvRoutes } from './routes/site-env'
import { siteLogRoutes } from './routes/site-logs'
import { siteRemovalRoute, siteRoutes } from './routes/sites'
import { tailRoutes } from './routes/tail'
import { checkRecentSites } from './site-health'
import { dailyUsageJob } from './usage'

// Forge Cloud: hosting for sites built in Forge. Holds the Cloudflare API token;
// the desktop app never sees it. Files go straight from the app to Cloudflare
// with a short-lived upload token, so this Worker stays tiny (free-plan friendly).

export type { Env } from './env'

const app = new Hono<AppEnv>()

app.onError(handleError)

// No sign-in needed, so registered before the sign-in check below.
publicRoutes(app)

app.use('/v1/*', requireGitHubUser)

adminRoutes(app)
billingRoutes(app)
siteRoutes(app)
deployRoutes(app)
analyticsRoutes(app)
siteEnvRoutes(app)
siteLogRoutes(app)
tailRoutes(app)
domainRoutes(app)
siteRemovalRoute(app)

export { NameLock } from './name-lock'
export { OwnerGate } from './owner-gate'

export default {
  fetch: app.fetch,
  // Once a day: measure usage, pause free sites over the allowance, bill Pro's extra on
  // the 1st, then make sure the sites published since yesterday answer.
  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    // The health check runs even when the usage job stops on an error.
    ctx.waitUntil(
      dailyUsageJob(env)
        .catch((e) => console.log('usage job stopped:', (e as Error).message))
        .then(() => checkRecentSites(env))
    )
  }
} satisfies ExportedHandler<Env>
