// Visitor counting for sites on Forge hosting. Each site gets a tiny entry module in
// front of its own code that records page views (country, page, referrer, device)
// in Cloudflare Analytics Engine. No cookies, no personal data; bots are skipped.

export const VISITS_DATASET = 'forge_visits'
export const VISITS_BINDING = 'FORGE_VISITS'

/** The module that records a page view. `site` is a validated site name. */
function recorder(site: string): string {
  return `
const SITE = ${JSON.stringify(site)}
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
    if (!(request.headers.get('accept') || '').includes('text/html')) return
    const ua = request.headers.get('user-agent') || ''
    if (/bot|crawl|spider|slurp|preview|monitor|curl|wget|python|headless/i.test(ua)) return
    const url = new URL(request.url)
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
        await visitorId(request, env)
      ],
      // Approximate location of the city (from Cloudflare), for the map's dots.
      doubles: [1, Number((request.cf && request.cf.latitude) || 0), Number((request.cf && request.cf.longitude) || 0)]
    })
  } catch {}
}`
}

/** For a site with its own server code: record, then hand over to that code unchanged. */
export function wrapperModule(main: string, site: string): string {
  const from = './' + main.replace(/^\.?\//, '')
  return `import * as site from ${JSON.stringify(from)}
export * from ${JSON.stringify(from)}
${recorder(site)}
const app = site.default
const wrapped = typeof app === 'object' && app && typeof app.fetch === 'function'
  ? { ...app, fetch(request, env, ctx) { ctx.waitUntil(recordVisit(request, env)); return app.fetch(request, env, ctx) } }
  : app
export default wrapped
`
}

/** For a static site: record, then serve the uploaded file. */
export function staticModule(site: string): string {
  return `${recorder(site)}
export default { fetch(request, env, ctx) { ctx.waitUntil(recordVisit(request, env)); return env.ASSETS.fetch(request) } }
`
}

/** Analytics Engine SQL for one site over the last `days` days. Names are validated [a-z0-9-]. */
export function visitsQueries(site: string, days: number): Record<string, string> {
  const where = `WHERE index1 = '${site}' AND timestamp > NOW() - INTERVAL '${days}' DAY`
  // Visitors: distinct visitor ids (blob6). Ids change every day, so a range counts each
  // person once per day they visited.
  const visitors = `count(DISTINCT blob6)`
  const top = (blob: string, limit: number) =>
    `SELECT ${blob} AS key, ${visitors} AS visitors, SUM(_sample_interval) AS visits FROM ${VISITS_DATASET} ${where} AND blob6 != '' GROUP BY key ORDER BY visitors DESC LIMIT ${limit}`
  return {
    // Visitors seen in the last 5 minutes.
    live: `SELECT 'now' AS key, ${visitors} AS visitors, SUM(_sample_interval) AS visits FROM ${VISITS_DATASET} WHERE index1 = '${site}' AND timestamp > NOW() - INTERVAL '5' MINUTE AND blob6 != ''`,
    daily: `SELECT toStartOfDay(timestamp) AS key, ${visitors} AS visitors, SUM(_sample_interval) AS visits FROM ${VISITS_DATASET} ${where} AND blob6 != '' GROUP BY key ORDER BY key`,
    countries: top('blob1', 250),
    pages: top('blob2', 10),
    referrers: top('blob3', 10),
    devices: top('blob4', 3),
    cities: `SELECT blob5 AS key, blob1 AS country, AVG(double2) AS lat, AVG(double3) AS lon, ${visitors} AS visitors, SUM(_sample_interval) AS visits FROM ${VISITS_DATASET} ${where} AND blob5 != '' AND blob6 != '' GROUP BY key, country ORDER BY visitors DESC LIMIT 100`
  }
}
