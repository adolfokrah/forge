// Pausing a site: instead of switching it off (visitors would see Cloudflare's own
// error page), Forge deploys a small "paused" page as a new version of the site's
// Worker, and remembers the version it replaced. Resuming deploys that exact
// version again, with its code, files and secrets, without re-uploading anything.

import { cf, type CfEnv } from './cf'
import { putSite, type SiteRecord } from './sites'
import { workerName } from './names'

export type PauseReason = 'free' | 'cap'

interface Deployment {
  versions: { version_id: string; percentage: number }[]
}

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Taking a short break</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.55 -apple-system,system-ui,sans-serif;background:#fafafa;color:#333}
@media (prefers-color-scheme:dark){body{background:#151515;color:#ccc}}main{max-width:380px;padding:24px;text-align:center}h1{font-size:22px;font-weight:600;margin:0 0 8px}p{margin:0;opacity:.75}</style></head>
<body><main><h1>Taking a short break</h1><p>This site is paused for the moment. Please check back soon.</p></main></body></html>`

const MODULE = `const PAGE = ${JSON.stringify(PAGE)}
export default {
  fetch() {
    return new Response(PAGE, {
      status: 503,
      headers: { 'content-type': 'text/html; charset=utf-8', 'retry-after': '86400', 'cache-control': 'no-store' }
    })
  }
}
`

export async function pauseSite(
  env: CfEnv & { SITES: KVNamespace },
  site: SiteRecord,
  reason: PauseReason,
  month: string
): Promise<SiteRecord> {
  if (site.paused === month) return site
  const script = workerName(site.name)
  const { deployments } = await cf<{ deployments: Deployment[] }>(
    env,
    `/workers/scripts/${script}/deployments`
  )
  const live = deployments[0]?.versions ?? []
  const form = new FormData()
  form.append(
    'metadata',
    JSON.stringify({
      main_module: 'paused.js',
      compatibility_date: '2026-11-01',
      annotations: {
        'workers/message': `Paused by Forge (${reason === 'cap' ? 'spending limit' : 'free allowance'})`
      }
    })
  )
  form.append(
    'paused.js',
    new File([MODULE], 'paused.js', { type: 'application/javascript+module' })
  )
  const version = await cf<{ id: string }>(env, `/workers/scripts/${script}/versions`, {
    method: 'POST',
    body: form
  })
  await cf(env, `/workers/scripts/${script}/deployments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      strategy: 'percentage',
      versions: [{ version_id: version.id, percentage: 100 }]
    })
  })
  const next: SiteRecord = {
    ...site,
    paused: month,
    pausedFor: reason,
    pausedFrom: live.length ? live : undefined
  }
  await putSite(env, next)
  return next
}

export async function resumeSite(
  env: CfEnv & { SITES: KVNamespace },
  site: SiteRecord
): Promise<void> {
  const script = workerName(site.name)
  if (site.pausedFrom?.length)
    await cf(env, `/workers/scripts/${script}/deployments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // force: the paused page has no secrets, so going back counts as a secret change.
      body: JSON.stringify({ strategy: 'percentage', versions: site.pausedFrom, force: true })
    })
  else
    // Paused before pages existed: the address was switched off instead.
    await cf(env, `/workers/scripts/${script}/subdomain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true, previews_enabled: false })
    })
  await putSite(env, { ...site, paused: undefined, pausedFor: undefined, pausedFrom: undefined })
}
