// Visitor counting for sites on Forge hosting. Each site gets a tiny entry module in
// front of its own code that records page views (country, page, referrer, device)
// in Cloudflare Analytics Engine. No cookies, no personal data; bots are skipped.
//
// Every site writes to the same dataset, and a site's own server code can reach the
// binding, so the site name in a row (index1) proves nothing. Forge's counter also
// writes a tag only Forge Cloud can work out (an HMAC of the site name with its
// secret), and a site's analytics count only rows carrying that site's tag.
//
// The counter hands the site's code an env without its own bindings. The site's code can
// still reach them through `import { env } from 'cloudflare:workers'` or `process.env`,
// and that's allowed: sites read their secrets that way, and `disallow_importable_env`
// (which would stop it) also empties `process.env`, breaking every site that uses it. The
// tag is the real control: FORGE_VISIT_SALT is per site (siteSalt), so nothing a site's
// code can read lets it work out another site's tag.
//
// Sites last published before tags existed still run a counter that writes no tag. Their
// untagged rows count until VISIT_TAGS_REQUIRED; after that only tagged rows do, so
// publishing again (which adds the tag) keeps their visits counting.

import { BOT_AGENT, BROWSER_AGENT, DATA_CENTRE_ASNS, NOT_A_PAGE } from './visit-filters'

export const VISITS_DATASET = 'forge_visits'
export const VISITS_BINDING = 'FORGE_VISITS'

/** From then on, rows without a site's tag count for nobody. */
export const VISIT_TAGS_REQUIRED = '2027-01-15T00:00:00.000Z'

/** Since when a site's visits must carry its tag: its first tagged publish, or the cutoff. */
export const visitTagFrom = (site: { visitTagSince?: string }): string =>
  site.visitTagSince ?? VISIT_TAGS_REQUIRED

/** The tag that marks a site's own visits: other sites can't compute it. */
export async function visitTag(secret: string, site: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const mac = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`visits:${site}`))
  )
  return Array.from(mac.slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('')
}

/** The module that records a page view. `site` is a validated site name, `tag` its visitTag. */
export const PRIMARY_HOST_BINDING = 'FORGE_PRIMARY_HOST'

/**
 * The entry module's shared part: the visit counter, and the forwards that give a site one
 * address: Forge's hostnames for it (workers.dev, forge-app.site) to its home (its own domain
 * once live, else its forge-app.site address), and each own domain to the other half of its
 * pair (www.bakery.com to bakery.com, see pairRedirects). GET and HEAD get a 301; other
 * requests a 308, so a form post or webhook keeps its method and body.
 */
function recorder(
  site: string,
  tag: string,
  own: string[],
  redirects: Record<string, string>
): string {
  return `
const SITE = ${JSON.stringify(site)}
const TAG = ${JSON.stringify(tag)}
const OWN = ${JSON.stringify(own)}
const PAIRS = ${JSON.stringify(redirects)}
const DATA_CENTRES = new Set(${JSON.stringify(DATA_CENTRE_ASNS)})
const NOT_A_PAGE = ${NOT_A_PAGE}
const BOT_AGENT = ${BOT_AGENT}
const BROWSER_AGENT = ${BROWSER_AGENT}
function homeRedirect(request, env) {
  const url = new URL(request.url)
  const home = Object.prototype.hasOwnProperty.call(PAIRS, url.host)
    ? PAIRS[url.host]
    : OWN.some((d) => url.host.endsWith('.' + d))
      ? env.${PRIMARY_HOST_BINDING}
      : null
  if (!home || url.host === home) return null
  url.protocol = 'https:'
  url.host = home
  const keep = request.method !== 'GET' && request.method !== 'HEAD'
  // A short cache, so a browser that once got a wrong forward doesn't keep it for good.
  return new Response(null, {
    status: keep ? 308 : 301,
    headers: { Location: url.toString(), 'Cache-Control': 'public, max-age=3600' }
  })
}
async function visitorId(request, env) {
  // Anonymous and rotating daily: the same person counts once per day, and the
  // hash can't be turned back into who they are. Nothing is stored on their device.
  const ip = request.headers.get('cf-connecting-ip') || ''
  const ua = request.headers.get('user-agent') || ''
  const day = new Date().toISOString().slice(0, 10)
  const data = new TextEncoder().encode([env.${'FORGE_VISIT_SALT'} || '', day, SITE, ip, ua].join('|'))
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
  return Array.from(hash.slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('')
}
async function recordVisit(request, env) {
  try {
    if (request.method !== 'GET') return
    const h = request.headers
    if (!(h.get('accept') || '').includes('text/html')) return
    // A person opening a page: browsers mark that navigation (scripts and scrapers don't), and
    // a link prefetched or prerendered in the background isn't a visit (yet).
    if (h.get('sec-fetch-mode') !== 'navigate' || h.get('sec-fetch-dest') !== 'document') return
    if (/prefetch|prerender/i.test((h.get('sec-purpose') || '') + (h.get('purpose') || ''))) return
    const ua = h.get('user-agent') || ''
    if (!BROWSER_AGENT.test(ua) || BOT_AGENT.test(ua)) return
    // Scrapers posing as a browser come from cloud networks; robot files aren't pages.
    if (request.cf && DATA_CENTRES.has(Number(request.cf.asn))) return
    const url = new URL(request.url)
    if (NOT_A_PAGE.test(url.pathname)) return
    let from = ''
    try { from = new URL(request.headers.get('referer') || '').host } catch {}
    if (from === url.host) from = ''
    const device = /ipad|tablet/i.test(ua) ? 'tablet' : /mobile|android|iphone/i.test(ua) ? 'mobile' : 'desktop'
    env.${VISITS_BINDING}?.writeDataPoint({
      indexes: [SITE],
      blobs: [
        (request.cf && request.cf.country) || 'XX',
        url.pathname.slice(0, 200),
        from.slice(0, 200),
        device,
        ((request.cf && request.cf.city) || '').slice(0, 100),
        await visitorId(request, env),
        TAG
      ],
      // Approximate location of the city (from Cloudflare), for the map's dots.
      doubles: [1, Number((request.cf && request.cf.latitude) || 0), Number((request.cf && request.cf.longitude) || 0)]
    })
  } catch {}
}`
}

/**
 * For a site with its own server code: record, then hand over to that code, without the
 * counter's own bindings. Every way a Worker can export its handlers gets the trimmed env: an
 * object (each handler: fetch, scheduled, queue, …) or a class (WorkerEntrypoint style).
 * The full env stays in a private WeakMap the site's code can't reach.
 */
export function wrapperModule(
  main: string,
  site: string,
  tag: string,
  own: string[] = [],
  redirects: Record<string, string> = {}
): string {
  const from = './' + main.replace(/^\.?\//, '')
  return `import * as site from ${JSON.stringify(from)}
export * from ${JSON.stringify(from)}
${recorder(site, tag, own, redirects)}
const app = site.default
function trim(env) {
  if (!env || typeof env !== 'object') return env
  const { ${VISITS_BINDING}, FORGE_VISIT_SALT, ${PRIMARY_HOST_BINDING}, ...siteEnv } = env
  return siteEnv
}
let wrapped = app
if (typeof app === 'function' && app.prototype) {
  const full = new WeakMap()
  wrapped = class extends app {
    constructor(ctx, env) {
      super(ctx, trim(env))
      full.set(this, { ctx, env })
    }
  }
  if (typeof app.prototype.fetch === 'function')
    wrapped.prototype.fetch = function (request) {
      const own = full.get(this)
      const home = own && homeRedirect(request, own.env)
      if (home) return home
      if (own && own.ctx && own.ctx.waitUntil) own.ctx.waitUntil(recordVisit(request, own.env))
      return app.prototype.fetch.call(this, request)
    }
} else if (typeof app === 'object' && app) {
  wrapped = {}
  for (const key of Object.keys(app)) {
    const handler = app[key]
    wrapped[key] = typeof handler !== 'function' ? handler
      : key === 'fetch'
        ? function (request, env, ctx) {
            const home = homeRedirect(request, env)
            if (home) return home
            ctx.waitUntil(recordVisit(request, env))
            return handler.call(app, request, trim(env), ctx)
          }
        : function (event, env, ctx) { return handler.call(app, event, trim(env), ctx) }
  }
}
export default wrapped
`
}

/** For a static site: record, then serve the uploaded file. */
export function staticModule(
  site: string,
  tag: string,
  own: string[] = [],
  redirects: Record<string, string> = {}
): string {
  return `${recorder(site, tag, own, redirects)}
export default { fetch(request, env, ctx) { const home = homeRedirect(request, env); if (home) return home; ctx.waitUntil(recordVisit(request, env)); return env.ASSETS.fetch(request) } }
`
}

/**
 * Analytics Engine SQL for one site over the last `days` days. Names are validated [a-z0-9-].
 * Only rows carrying the site's visitTag count, plus untagged rows from before `since`
 * (visitTagFrom: when tagging started for the site, or the cutoff for sites not yet tagged).
 * The tag comes from the name alone, so a name someone deleted and someone else took later
 * has the same tag: `from` (the site record's createdAt) keeps out every row from before
 * the current owner had it.
 */
export function visitsQueries(
  site: string,
  days: number,
  tagged: { tag: string; since: string; from?: string }
): Record<string, string> {
  const since = new Date(tagged.since)
  const from = tagged.from === undefined ? null : new Date(tagged.from)
  if (
    !/^[0-9a-f]{32}$/.test(tagged.tag) ||
    Number.isNaN(since.getTime()) ||
    (from && Number.isNaN(from.getTime()))
  )
    throw new Error('Bad visit tag.')
  const sql = (d: Date): string => d.toISOString().slice(0, 19).replace('T', ' ')
  const at = sql(since)
  let mine = `index1 = '${site}' AND (blob7 = '${tagged.tag}' OR (blob7 = '' AND timestamp < toDateTime('${at}')))`
  if (from) mine += ` AND timestamp >= toDateTime('${sql(from)}')`
  const where = `WHERE ${mine} AND timestamp > NOW() - INTERVAL '${days}' DAY`
  // Visitors: distinct visitor ids (blob6). Ids change every day, so a range counts each
  // person once per day they visited.
  const visitors = `count(DISTINCT blob6)`
  const top = (blob: string, limit: number) =>
    `SELECT ${blob} AS key, ${visitors} AS visitors, SUM(_sample_interval) AS visits FROM ${VISITS_DATASET} ${where} AND blob6 != '' GROUP BY key ORDER BY visitors DESC LIMIT ${limit}`
  return {
    // Visitors seen in the last 5 minutes.
    live: `SELECT 'now' AS key, ${visitors} AS visitors, SUM(_sample_interval) AS visits FROM ${VISITS_DATASET} WHERE ${mine} AND timestamp > NOW() - INTERVAL '5' MINUTE AND blob6 != ''`,
    daily: `SELECT toStartOfDay(timestamp) AS key, ${visitors} AS visitors, SUM(_sample_interval) AS visits FROM ${VISITS_DATASET} ${where} AND blob6 != '' GROUP BY key ORDER BY key`,
    countries: top('blob1', 250),
    pages: top('blob2', 10),
    referrers: top('blob3', 10),
    devices: top('blob4', 3),
    cities: `SELECT blob5 AS key, blob1 AS country, AVG(double2) AS lat, AVG(double3) AS lon, ${visitors} AS visitors, SUM(_sample_interval) AS visits FROM ${VISITS_DATASET} ${where} AND blob5 != '' AND blob6 != '' GROUP BY key, country ORDER BY visitors DESC LIMIT 100`
  }
}
