// A site's own address on Forge's domain: <name>.forge-app.site. One wildcard DNS record
// covers every name; at publish, a Worker route sends that hostname to the site's Worker.

import { cfZone } from './cf'
import type { DomainEnv } from './domains'
import { workerName } from './names'

export interface AddressEnv extends DomainEnv {
  /** The domain free sites live under (forge-app.site). Unset: workers.dev only. */
  SITES_DOMAIN?: string
}

/** The hostname a site gets on Forge's domain, or null when that isn't set up. */
export const siteHost = (name: string, env: { SITES_DOMAIN?: string }): string | null =>
  env.SITES_DOMAIN ? `${workerName(name)}.${env.SITES_DOMAIN}` : null

/** The hostnames Forge itself serves a site on (an own domain, once live, is the home). */
export const ownSuffixes = (env: { SUBDOMAIN: string; SITES_DOMAIN?: string }): string[] => [
  `${env.SUBDOMAIN}.workers.dev`,
  ...(env.SITES_DOMAIN ? [env.SITES_DOMAIN] : [])
]

interface Route {
  id: string
  pattern: string
}

/** Makes sure <name>.<domain>/* reaches the site's Worker; returns the route's id. */
export async function ensureSiteRoute(env: AddressEnv, name: string): Promise<string | null> {
  const host = siteHost(name, env)
  if (!host || !env.SAAS_ZONE_ID) return null
  const pattern = `${host}/*`
  try {
    const route = await cfZone<Route>(env, '/workers/routes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pattern, script: workerName(name) })
    })
    return route.id
  } catch (e) {
    // The route may be there from an earlier publish whose id was lost: find it.
    if (!/already exists|10020/i.test(String(e))) throw e
    const routes = await cfZone<Route[]>(env, '/workers/routes')
    return routes.find((r) => r.pattern === pattern)?.id ?? null
  }
}

/** Removes a site's route when the site goes away. */
export async function removeSiteRoute(env: AddressEnv, routeId: string): Promise<void> {
  await cfZone(env, `/workers/routes/${routeId}`, { method: 'DELETE' }).catch((e) => {
    if (!/not found|10007|10009/i.test(String(e))) throw e
  })
}
