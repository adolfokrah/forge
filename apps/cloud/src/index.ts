import { Hono } from 'hono'
import { z } from 'zod'
import { checkName, siteUrl, workerName } from './names'
import {
  LIMITS,
  StripeError,
  checkoutUrl,
  donePage,
  invoicesFor,
  gzipSize,
  planFor,
  planOffers,
  portalUrl
} from './billing'
import { FILES, LATEST_PAGE, latestFile, latestVersion, releaseFile } from './downloads'
import { downloadsQueries, githubCounts, recordDownload, updatePayload } from './download-stats'
import {
  Heartbeat,
  isAdmin,
  hostingStats,
  moneyStats,
  newInstallsByDay,
  percentYes,
  publisherCount,
  recordHeartbeat,
  usageQueries,
  type Row as CountRow
} from './usage-stats'
import { cf, CF, graphql, HttpError } from './cf'
import { checkNewSite, domainCount, extraSitesThisMonth, notePeakSites, planUsage } from './limits'
import {
  recordUpdateCheck,
  updateCheckPlatform,
  updateChecksQueries,
  updateCheckStats
} from './update-checks'
import {
  commitName,
  freeName,
  getSite,
  isBillable,
  ownerKey,
  putSite,
  releaseName,
  reserveName,
  siteKey,
  sitesOf,
  type SiteRecord
} from './sites'
import {
  checkHostname,
  claimDomain,
  domainsReady,
  domainStatus,
  MAX_DOMAINS_PER_SITE,
  removeDomain,
  removeSiteDomains,
  verifyDomain
} from './domains'
import {
  dailyUsageJob,
  monthOf,
  monthRange,
  pausedOwner,
  dropScriptUse,
  endScriptUse,
  openScriptUse,
  recordScriptUse,
  resumeSites,
  setSpendingCap,
  usageReport
} from './usage'
import { rememberEmail, sendTestAlert, type AlertEnv } from './alerts'
import {
  staticModule,
  visitsQueries,
  visitTag,
  visitTagFrom,
  VISIT_TAGS_REQUIRED,
  VISITS_BINDING,
  VISITS_DATASET,
  wrapperModule
} from './visits'

// Forge Cloud: hosting for sites built in Forge. Holds the Cloudflare API token;
// the desktop app never sees it. Files go straight from the app to Cloudflare
// with a short-lived upload token, so this Worker stays tiny (free-plan friendly).

export interface Env extends AlertEnv {
  SITES: KVNamespace
  /** Who holds each site name (name-lock.ts). */
  NAMES: DurableObjectNamespace
  VISIT_SALT: string
  ACCOUNT_ID: string
  SUBDOMAIN: string
  CF_API_TOKEN: string
  STRIPE_SECRET_KEY: string
  /** Customer domains (Cloudflare for SaaS): our zone, and what customers point a CNAME at. */
  SAAS_ZONE_ID?: string
  SAAS_TARGET?: string
  /**
   * Optional: a client secret of the Forge Desktop GitHub App. When set, a sign-in counts
   * only if GitHub confirms the token was issued to that app (not to another app the
   * person uses). Without it, only the token's kind is checked.
   */
  GITHUB_CLIENT_SECRET?: string
  /** Download counts (download-stats.ts). */
  FORGE_DOWNLOADS?: AnalyticsEngineDataset
  /** GitHub ids (comma-separated) of Forge's admins, who may see the download and usage counts. */
  ADMIN_GITHUB_IDS?: string
  /** Anonymous daily heartbeats from installed copies (usage-stats.ts). */
  FORGE_USAGE?: AnalyticsEngineDataset
  /** Update-feed checks from installed copies of any version (admin stats). */
  FORGE_UPDATE_CHECKS?: AnalyticsEngineDataset
}

/** The Forge Desktop GitHub App, which signs people in (apps/desktop/src/main/services/github/auth.ts). */
const GITHUB_CLIENT_ID = 'Iv23lifZhnNgATyt20Pj'

interface User {
  id: number
  login: string
}

const app = new Hono<{ Bindings: Env; Variables: { user: User } }>()

app.onError((e, c) => {
  if (e instanceof StripeError)
    return c.json({ error: `Billing is unavailable right now: ${e.message}` }, 502)
  const status = e instanceof HttpError ? e.status : 500
  return c.json(
    {
      error: e instanceof HttpError ? e.message : 'Something went wrong on Forge Cloud.',
      ...(e instanceof HttpError && e.code ? { code: e.code } : {})
    },
    status as 500
  )
})

app.get('/', (c) => c.json({ ok: true, service: 'forge-cloud' }))

// Installer downloads for the website (public, no sign-in): /download/mac-arm64 etc.
// Each one redirects to that installer on the latest GitHub release.
app.get('/download', async (c) => {
  const version = await latestVersion()
  return c.json({
    version,
    files: Object.fromEntries(
      Object.entries(FILES).map(([k, v]) => [
        k,
        {
          file: version ? v.file(version) : null,
          label: v.label,
          url: new URL(`/download/${k}`, c.req.url).href
        }
      ])
    )
  })
})
app.get('/download/:target', async (c) => {
  const item = FILES[c.req.param('target')]
  if (!item) return c.json({ error: 'Unknown download.' }, 404)
  const version = await latestVersion()
  recordDownload(c.env.FORGE_DOWNLOADS, c.req.raw, {
    kind: 'install',
    target: c.req.param('target'),
    version
  })
  // GitHub unreachable: its releases page still lists every installer.
  return c.redirect(version ? releaseFile(version, item.file(version)) : LATEST_PAGE, 302)
})

// Updates for installed copies of Forge (electron-updater's "generic" feed): the
// latest*.yml files and the installers of the latest GitHub release, by name.
app.get('/updates/:file', (c) => {
  const file = c.req.param('file')
  if (!/^[A-Za-z0-9._-]{1,120}$/.test(file) || file.startsWith('.'))
    return c.json({ error: 'Unknown file.' }, 404)
  // Only the installer itself counts as an update, not the small files the updater checks first.
  const payload = updatePayload(file)
  if (payload) recordDownload(c.env.FORGE_DOWNLOADS, c.req.raw, { kind: 'update', ...payload })
  // The update feed itself: one check from an installed copy (any version), counted
  // per network and day without keeping the address.
  const platform = updateCheckPlatform(file)
  if (platform) {
    const counting = recordUpdateCheck(
      c.env.FORGE_UPDATE_CHECKS,
      c.env.VISIT_SALT,
      c.req.raw,
      platform
    ).catch(() => undefined)
    try {
      c.executionCtx.waitUntil(counting)
    } catch {
      // No execution context (tests): the count still finishes on its own.
    }
  }
  return c.redirect(latestFile(file), 302)
})

// Where Stripe sends people back after paying or managing billing (no sign-in needed).
app.get('/billing/done', (c) => c.html(donePage(c.req.query('status'))))

/* ---------- who is calling: their GitHub sign-in ---------- */

/** A salt per site, derived from Forge Cloud's secret; the same across publishes. */
async function siteSalt(env: Env, site: string): Promise<string> {
  return sha256(`${env.VISIT_SALT}:${site}`)
}

async function sha256(text: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** True when GitHub confirms the token belongs to the Forge Desktop app. */
async function issuedToForge(env: Env, token: string): Promise<boolean> {
  const res = await fetch(`https://api.github.com/applications/${GITHUB_CLIENT_ID}/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${GITHUB_CLIENT_ID}:${env.GITHUB_CLIENT_SECRET}`)}`,
      'User-Agent': 'forge-cloud',
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ access_token: token })
  })
  if (res.status === 404 || res.status === 422) return false
  if (!res.ok) throw new HttpError(502, 'GitHub is unavailable right now. Try again in a minute.')
  const body = (await res.json()) as { app?: { client_id?: string } }
  return body.app?.client_id === GITHUB_CLIENT_ID
}

/* ---------- anonymous usage heartbeat (no sign-in) ---------- */

// Registered before the sign-in check below, so installed copies can send it without one.
app.post('/v1/heartbeat', async (c) => {
  const body = Heartbeat.safeParse(await c.req.json().catch(() => null))
  if (!body.success) return c.json({ error: 'Bad heartbeat.' }, 400)
  const cf = (c.req.raw as Request & { cf?: { country?: string } }).cf
  await recordHeartbeat(c.env, body.data, {
    ip: c.req.header('cf-connecting-ip') ?? '',
    country: cf?.country ?? 'XX'
  })
  // The same answer whether it was counted or over a limit.
  return c.body(null, 204)
})

app.use('/v1/*', async (c, next) => {
  const token = c.req.header('Authorization')?.match(/^Bearer\s+(\S+)$/)?.[1]
  if (!token) throw new HttpError(401, 'Connect GitHub in Forge to publish.')
  // Forge signs in through its GitHub App, whose tokens for a person start with ghu_.
  // Personal access tokens and other kinds of app tokens are refused.
  if (!token.startsWith('ghu_')) throw new HttpError(401, 'Connect GitHub in Forge to publish.')
  // Remember who a token belongs to for 5 minutes, keyed by its hash (never the token itself).
  const key = `gh:${await sha256(token)}`
  let user = (await c.env.SITES.get<User>(key, 'json')) ?? null
  if (!user) {
    // Without the app's secret Forge can't tell its own sign-ins from any other GitHub app's,
    // so it refuses rather than trusting every ghu_ token.
    if (!c.env.GITHUB_CLIENT_SECRET)
      throw new HttpError(
        503,
        'Forge hosting isn’t set up to check sign-ins right now. Try again later.'
      )
    if (!(await issuedToForge(c.env, token)))
      throw new HttpError(401, 'Your GitHub sign-in expired. Connect GitHub again in Forge.')
    const res = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${token}`,
        'User-Agent': 'forge-cloud',
        Accept: 'application/vnd.github+json'
      }
    })
    if (!res.ok)
      throw new HttpError(401, 'Your GitHub sign-in expired. Connect GitHub again in Forge.')
    const u = (await res.json()) as { id: number; login: string; email?: string | null }
    user = { id: u.id, login: u.login }
    // For usage emails, if they show one on GitHub (Pro customers' Stripe address comes first).
    c.executionCtx.waitUntil(rememberEmail(c.env, u.id, u.email ?? null).catch(() => undefined))
    await c.env.SITES.put(key, JSON.stringify(user), { expirationTtl: 300 })
  }
  c.set('user', user)
  await next()
})

/* ---------- download and usage counts (Forge's own admins only) ---------- */

/** Runs Analytics Engine SQL queries by name; a query that fails comes back as null. */
async function aeRows<T extends Record<string, unknown>>(
  env: Env,
  queries: Record<string, string>
): Promise<Record<string, T[] | null>> {
  const rows = await Promise.all(
    Object.entries(queries).map(async ([k, sql]) => {
      const res = await fetch(`${CF}/accounts/${env.ACCOUNT_ID}/analytics_engine/sql`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.CF_API_TOKEN}` },
        body: sql
      }).catch(() => null)
      if (!res?.ok) return [k, null] as const
      const body = (await res.json()) as { data?: T[] }
      return [k, body.data ?? []] as const
    })
  )
  return Object.fromEntries(rows)
}

async function downloadCounts(env: Env, days: number) {
  const [github, raw] = await Promise.all([
    githubCounts(env.SITES).catch(() => []),
    aeRows<{ key: string; kind: string; count: string | number }>(env, downloadsQueries(days))
  ])
  const by = Object.fromEntries(
    Object.entries(raw).map(([k, rows]) => [
      k,
      rows
        ? rows.map((r) => ({ key: String(r.key), kind: String(r.kind), count: Number(r.count) }))
        : null
    ])
  )
  const total = (kind: string) =>
    (by['daily'] ?? []).filter((r) => r.kind === kind).reduce((n, r) => n + r.count, 0)
  return {
    days,
    // Downloads through Forge's own links: the website's buttons and installed copies updating.
    forge: by['daily'] ? { installs: total('install'), updates: total('update'), ...by } : null,
    // GitHub's own counts per release file, all time (includes downloads straight from GitHub).
    github: { total: github.reduce((n, a) => n + a.downloads, 0), files: github }
  }
}

const adminDays = (q: string | undefined): number => Math.min(Math.max(Number(q) || 30, 1), 90)

// Anyone who isn't an admin sees the same as for a route that doesn't exist.
const notFound = { error: 'Not found.' }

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
  const counted = (rows: { key: string; count: string | number }[] | null | undefined) =>
    (rows ?? []).map((r) => ({ key: String(r.key), count: Number(r.count) }))
  const rows = (k: string): CountRow[] | null =>
    raw[k] ? raw[k]!.map((r) => ({ key: String(r.key), count: Number(r.count) })) : null
  const one = (k: string): number | null => (rows(k) ? (rows(k)![0]?.count ?? 0) : null)
  // First-seen times stay as Analytics Engine's timestamp text.
  const firstSeen = raw['firstSeen']
  return c.json({
    days,
    downloads,
    usage: raw['daily']
      ? {
          active: {
            range: one('range'),
            today: one('today'),
            week: one('week'),
            month: one('month')
          },
          daily: rows('daily'),
          newInstalls: firstSeen ? newInstallsByDay(firstSeen, days) : null,
          versions: rows('versions'),
          os: rows('os'),
          agents: rows('agents'),
          countries: rows('countries'),
          aiReadyPercent: percentYes(rows('aiReady') ?? []),
          publishedPercent: percentYes(rows('published') ?? [])
        }
      : null,
    updateChecks: checks['daily']
      ? updateCheckStats(counted(checks['daily']), counted(checks['byPlatform']), days)
      : null,
    publishers,
    hosting,
    money
  })
})

/* ---------- hosting plan ---------- */

app.get('/v1/billing', async (c) => {
  const [info, plans] = await Promise.all([
    planFor(c.env, c.get('user'), c.req.query('fresh') === '1'),
    planOffers(c.env)
  ])
  // Just upgraded: bring back sites that were paused for going over the free allowance.
  if (info.plan === 'pro' && c.req.query('fresh') === '1')
    c.executionCtx.waitUntil(resumeSites(c.env, c.get('user').id, 'pro').catch(() => undefined))
  const usage = await planUsage(c.env, c.get('user').id, info.plan)
  return c.json({ ...info, limits: LIMITS, plans, ...usage })
})

app.post('/v1/billing/checkout', async (c) => {
  const info = await planFor(c.env, c.get('user'), true)
  if (info.plan === 'pro') throw new HttpError(409, 'You are already on Forge Pro.')
  return c.json({ url: await checkoutUrl(c.env, c.get('user'), new URL(c.req.url).origin) })
})

/** What the caller's sites used this month (UTC), what it costs, and their invoices. */
app.get('/v1/billing/usage', async (c) => {
  const user = c.get('user')
  const [report, invoices, sites] = await Promise.all([
    usageReport(c.env, user),
    invoicesFor(c.env, user),
    sitesOf(c.env, user.id)
  ])
  const extraSites = await extraSitesThisMonth(c.env, user.id, report.plan)
  return c.json({
    period: report.period,
    plan: report.plan,
    limitBytes: LIMITS[report.plan].serverBytes,
    allowance: report.allowance,
    overage: report.overage,
    current: report.current,
    estimate: report.estimate,
    daily: report.daily,
    paused: report.paused,
    pauseReason: report.pauseReason,
    cap: report.cap,
    extraSites,
    sites: sites
      .map((s) => ({
        name: s.name,
        url: siteUrl(s.name, c.env.SUBDOMAIN),
        serverBytes: s.serverBytes ?? null,
        ...(report.bySite.get(s.name) ?? { requests: 0, errors: 0, cpuMs: 0 })
      }))
      .sort((a, b) => b.requests - a.requests),
    invoices
  })
})

/** Pro's monthly limit on extra charges, in cents; null removes it. */
app.put('/v1/billing/cap', async (c) => {
  const user = c.get('user')
  const body = z
    .object({ cents: z.number().int().min(0).max(1_000_000).nullable() })
    .safeParse(await c.req.json().catch(() => null))
  if (!body.success) throw new HttpError(400, 'Enter an amount in dollars, like 20.')
  if ((await planFor(c.env, user, true)).plan !== 'pro')
    throw new HttpError(
      402,
      'A spending limit is for Forge Pro: the free plan is never charged.',
      'upgrade'
    )
  await setSpendingCap(c.env, user.id, body.data.cents)
  return c.json({ ok: true })
})

/** Sends the caller a sample usage email, so they know what alerts look like. */
app.post('/v1/billing/test-alert', async (c) => {
  const user = c.get('user')
  const r = await usageReport(c.env, user)
  const fmt = (n: number): string => Math.round(n).toLocaleString('en-US')
  const body = `This is a test. Real emails like this arrive when your sites reach 80% of what your plan includes, go over it, or get paused.\n\nThis month so far:\nServer requests: ${fmt(r.current.requests.used)} of ${fmt(r.current.requests.included)} included\nServer time: ${fmt(r.current.cpuMs.used)} ms of ${fmt(r.current.cpuMs.included)} ms included\nExtra charges so far: $${(r.current.cents / 100).toFixed(2)}`
  try {
    return c.json({ sentTo: await sendTestAlert(c.env, user.id, body) })
  } catch (e) {
    throw new HttpError(400, (e as Error).message)
  }
})

app.post('/v1/billing/portal', async (c) =>
  c.json({ url: await portalUrl(c.env, c.get('user'), new URL(c.req.url).origin) })
)

/** The name must be valid, and free or already this person's. */
async function claimable(env: Env, name: string, user: User): Promise<SiteRecord | null> {
  const problem = checkName(name)
  if (problem) throw new HttpError(400, problem)
  const site = await getSite(env, name)
  if (site && site.owner !== user.id)
    throw new HttpError(409, `${name} is already taken. Try another name.`)
  return site
}

/* ---------- sites ---------- */

app.get('/v1/sites', async (c) => {
  const user = c.get('user')
  const list = await c.env.SITES.list({ prefix: `owner:${user.id}:` })
  const sites = await Promise.all(list.keys.map((k) => getSite(c.env, k.name.split(':')[2])))
  return c.json({
    sites: sites
      // An index key left behind by a name that changed hands isn't theirs any more.
      .filter((s): s is SiteRecord => s?.owner === user.id)
      .map((s) => ({ ...s, url: siteUrl(s.name, c.env.SUBDOMAIN) }))
  })
})

app.get('/v1/names/:name', async (c) => {
  const name = c.req.param('name')
  const problem = checkName(name)
  if (problem) return c.json({ available: false, reason: problem })
  const site = await getSite(c.env, name)
  const mine = site?.owner === c.get('user').id
  return c.json({
    available: !site || mine,
    mine,
    reason: site && !mine ? 'Taken' : null,
    url: siteUrl(name, c.env.SUBDOMAIN)
  })
})

const Manifest = z
  .record(
    z.string().regex(/^\/[^\0]{0,1023}$/),
    z.object({
      hash: z.string().regex(/^[0-9a-f]{32}$/),
      size: z
        .number()
        .int()
        .min(0)
        .max(25 * 1024 * 1024)
    })
  )
  .refine(
    (m) => Object.keys(m).length > 0 && Object.keys(m).length <= 20_000,
    'The site has no files, or too many.'
  )

/** Step 1: register the file list; Cloudflare says which files it still needs. */
app.post('/v1/sites/:name/deploy/start', async (c) => {
  const name = c.req.param('name')
  const user = c.get('user')
  // A new site has to fit the plan; publishing an existing one again always works.
  if (!(await claimable(c.env, name, user)))
    await checkNewSite(c.env, user.id, (await planFor(c.env, user, true)).plan)
  const body = z.object({ manifest: Manifest }).safeParse(await c.req.json().catch(() => null))
  if (!body.success) throw new HttpError(400, body.error.issues[0]?.message ?? 'Bad file list.')
  const session = await cf<{ jwt: string; buckets: string[][] }>(
    c.env,
    `/workers/scripts/${workerName(name)}/assets-upload-session`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ manifest: body.data.manifest })
    }
  )
  return c.json({
    jwt: session.jwt,
    buckets: session.buckets ?? [],
    // Files go straight here with the upload token; no account key involved.
    uploadUrl: `${CF}/accounts/${c.env.ACCOUNT_ID}/workers/assets/upload?base64=true`
  })
})

const FORGE_ENTRY = 'forge-entry.js'
// Parts of the upload and bindings that Forge adds itself. A site's own module or binding
// with one of these names would sit next to Forge's in the same upload, and which one
// Cloudflare keeps isn't something Forge should leave to chance.
const RESERVED_PARTS = new Set(['metadata', FORGE_ENTRY])
const RESERVED_BINDINGS = new Set([VISITS_BINDING, 'FORGE_VISIT_SALT'])

function checkReservedNames(
  worker: { modules: { name: string }[] } | null,
  bindings: {
    assets: string | null
    images: string | null
    self: string[]
    vars: Record<string, string>
  },
  secrets: Record<string, string>
): void {
  for (const m of worker?.modules ?? []) {
    if (RESERVED_PARTS.has(m.name.replace(/^(\.\/)+/, '').toLowerCase()))
      throw new HttpError(400, `A server file can’t be called “${m.name}”: Forge uses that name.`)
  }
  const names = [
    bindings.assets ?? 'ASSETS',
    ...(bindings.images ? [bindings.images] : []),
    ...bindings.self,
    ...Object.keys(bindings.vars),
    ...Object.keys(secrets)
  ]
  const seen = new Set<string>()
  for (const n of names) {
    if (RESERVED_BINDINGS.has(n))
      throw new HttpError(400, `The site can’t use the name ${n}: Forge uses it.`)
    if (seen.has(n))
      throw new HttpError(400, `The site uses the name ${n} for two different things.`)
    seen.add(n)
  }
}

/** Step 2 (after the app uploaded the files): put the site live. */
app.post('/v1/sites/:name/deploy/finish', async (c) => {
  const user = c.get('user')
  const name = c.req.param('name')
  const existing = await claimable(c.env, name, user)
  const Worker = z.object({
    mainModule: z.string().regex(/^[\w./-]{1,200}$/),
    modules: z
      .array(
        z.object({
          name: z.string().regex(/^[\w./-]{1,300}$/),
          type: z.enum(['esm', 'wasm', 'text', 'json']),
          content: z.string().max(12_000_000)
        })
      )
      .min(1)
      .max(500),
    compatibilityDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    compatibilityFlags: z
      .array(z.string().max(60))
      .max(20)
      .default([])
      // The counter keeps its bindings from the site's code by passing a smaller env; an
      // importable env (`import { env } from 'cloudflare:workers'`) would go around that.
      .refine(
        (f) => !f.includes('allow_importable_env'),
        'Sites on Forge can’t use allow_importable_env.'
      )
  })
  const body = z
    .object({
      jwt: z.string().min(10).max(10_000),
      spa: z.boolean().default(true),
      projectId: z.string().max(100).nullable().default(null),
      // A site with server code (TanStack Start, or Vite + Hono): its built Worker.
      worker: Worker.nullable().default(null),
      // How the platform serves files for that Worker (from its wrangler.json).
      assetsConfig: z.record(z.string(), z.unknown()).nullable().default(null),
      // Connections the site's own code asks for (e.g. Next.js via OpenNext). Only safe
      // kinds: its files, image resizing, plain settings, and links back to itself.
      bindings: z
        .object({
          assets: z
            .string()
            .regex(/^[A-Z_][A-Z0-9_]{0,63}$/)
            .nullable()
            .default(null),
          images: z
            .string()
            .regex(/^[A-Z_][A-Z0-9_]{0,63}$/)
            .nullable()
            .default(null),
          self: z
            .array(z.string().regex(/^[A-Z_][A-Z0-9_]{0,63}$/))
            .max(5)
            .default([]),
          vars: z
            .record(z.string().regex(/^[A-Z_][A-Z0-9_]{0,63}$/), z.string().max(5_000))
            .default({})
        })
        .default({ assets: null, images: null, self: [], vars: {} }),
      // Server secrets from the project's .env.local: passed straight to Cloudflare's
      // encrypted secret storage for this site only; Forge Cloud never stores them.
      secrets: z
        .record(z.string().regex(/^[A-Z_][A-Z0-9_]{0,63}$/), z.string().max(5_000))
        .refine((r) => Object.keys(r).length <= 64, 'Too many secrets.')
        .default({})
    })
    .safeParse(await c.req.json().catch(() => null))
  if (!body.success)
    throw new HttpError(400, body.error.issues[0]?.message ?? 'Bad publish request.')
  const { worker, secrets, bindings } = body.data
  const script = workerName(name)
  checkReservedNames(worker, bindings, secrets)

  // Server code over the free plan's limit needs Pro (static files don't count).
  let serverBytes = 0
  if (worker) {
    const size = (serverBytes = await gzipSize(
      worker.modules.map((m) =>
        m.type === 'wasm' ? Uint8Array.from(atob(m.content), (ch) => ch.charCodeAt(0)) : m.content
      )
    ))
    const { plan } = await planFor(c.env, user, true)
    const limit = LIMITS[plan].serverBytes
    const mb = (n: number): string => (n / 1024 / 1024).toFixed(1)
    if (size > limit)
      throw new HttpError(
        402,
        plan === 'free'
          ? `This site's server code is ${mb(size)} MB. The free plan hosts up to ${mb(limit)} MB. Upgrade to Forge Pro to publish it.`
          : `This site's server code is ${mb(size)} MB, over the ${mb(limit)} MB limit. Ask the AI to make the server code smaller.`,
        plan === 'free' ? 'upgrade' : 'too-big'
      )
  }

  // A paused site stays paused when published again, until the pause is lifted. Once an
  // owner is over the free allowance or their spending limit, no site of theirs gets
  // server code back this month, whatever its name (deleting and publishing again included).
  const month = monthOf(new Date())
  const sitePaused = existing?.paused === month ? existing.pausedFor : undefined
  const ownerPaused = worker ? await pausedOwner(c.env, user.id, month) : null
  const pausedFor = sitePaused ?? ownerPaused ?? undefined
  if (pausedFor) {
    const until = monthRange(month).end.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC'
    })
    if (pausedFor === 'cap')
      throw new HttpError(
        402,
        `${name} is paused because your sites reached your monthly spending limit. Raise or remove the limit in Hosting & billing → Usage to bring it back, or wait until ${until}.`,
        'cap'
      )
    if ((await planFor(c.env, user, true)).plan === 'free')
      throw new HttpError(
        402,
        `Your sites used this month's free server allowance, so ${name} is paused until ${until}. Upgrade to Forge Pro to bring it back now.`,
        'upgrade'
      )
  }

  const MIME = {
    esm: 'application/javascript+module',
    wasm: 'application/wasm',
    text: 'text/plain',
    json: 'application/json'
  }
  const form = new FormData()
  form.append(
    'metadata',
    JSON.stringify({
      // forge-entry.js counts page views, then runs the site's own code (or serves its files).
      main_module: FORGE_ENTRY,
      compatibility_date: worker?.compatibilityDate ?? '2026-11-01',
      compatibility_flags: [
        ...new Set([...(worker?.compatibilityFlags ?? []), 'disallow_importable_env'])
      ],
      assets: {
        jwt: body.data.jwt,
        config: worker
          ? { html_handling: 'auto-trailing-slash', ...(body.data.assetsConfig ?? {}) }
          : {
              html_handling: 'auto-trailing-slash',
              not_found_handling: body.data.spa ? 'single-page-application' : '404-page',
              // Pages pass through the counter; bundled files under /assets don't.
              run_worker_first: ['/*', '!/assets/*']
            }
      },
      bindings: [
        { type: 'assets', name: bindings.assets ?? 'ASSETS' },
        { type: 'analytics_engine', name: VISITS_BINDING, dataset: VISITS_DATASET },
        ...(bindings.images ? [{ type: 'images', name: bindings.images }] : []),
        // A link back to this same site only (Next.js uses it for caching).
        ...bindings.self.map((n) => ({ type: 'service', name: n, service: script })),
        ...Object.entries(bindings.vars).map(([n, text]) => ({
          type: 'plain_text',
          name: n,
          text
        })),
        ...Object.entries(secrets).map(([n, text]) => ({ type: 'secret_text', name: n, text })),
        // Per-site salt for anonymous daily visitor ids (see visits.ts).
        { type: 'secret_text', name: 'FORGE_VISIT_SALT', text: await siteSalt(c.env, name) }
      ],
      tags: [`owner-${user.id}`]
    })
  )
  if (worker)
    for (const m of worker.modules) {
      const bytes =
        m.type === 'wasm' ? Uint8Array.from(atob(m.content), (ch) => ch.charCodeAt(0)) : m.content
      form.append(m.name, new File([bytes], m.name, { type: MIME[m.type] }))
    }
  const tag = await visitTag(c.env.VISIT_SALT, name)
  form.append(
    FORGE_ENTRY,
    new File(
      [worker ? wrapperModule(worker.mainModule, name, tag) : staticModule(name, tag)],
      FORGE_ENTRY,
      {
        type: 'application/javascript+module'
      }
    )
  )
  if (!existing) await checkNewSite(c.env, user.id, (await planFor(c.env, user, true)).plan)
  // A new name: hold it while the upload runs, so two first publishes can't both take it.
  if (!existing && !(await reserveName(c.env, name, user.id)))
    throw new HttpError(409, `${name} is being taken by someone else right now. Try another name.`)
  // Before uploading, so usage is counted even if the owner deletes the site later; a site
  // that already ran server code counts from when it went live (or the 1st).
  const wasRunning = worker ? await openScriptUse(c.env, user.id, script) : null
  if (worker)
    await recordScriptUse(
      c.env,
      user.id,
      script,
      new Date(),
      existing && isBillable(existing) ? existing.createdAt : undefined
    )
  try {
    await cf(c.env, `/workers/scripts/${script}`, { method: 'PUT', body: form })
    await cf(c.env, `/workers/scripts/${script}/subdomain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true, previews_enabled: false })
    })
    if (!(await commitName(c.env, name, user.id)))
      throw new HttpError(409, `${name} was taken by someone else meanwhile. Try another name.`)
  } catch (e) {
    // Nothing went live: this publish ran nothing and holds nothing.
    if (worker && !wasRunning) {
      const opened = await openScriptUse(c.env, user.id, script)
      if (opened) await dropScriptUse(c.env, user.id, script, opened)
    }
    if (!existing) await releaseName(c.env, name, user.id)
    throw e
  }

  const now = new Date().toISOString()
  const record: SiteRecord = {
    name,
    owner: user.id,
    ownerLogin: user.login,
    projectId: body.data.projectId ?? existing?.projectId ?? null,
    serverBytes,
    domains: existing?.domains ?? [],
    visitTagSince: existing?.visitTagSince ?? now,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now
  }
  await putSite(c.env, record)
  await c.env.SITES.put(ownerKey(user.id, name), '1')
  // Pro's extra sites are billed on the month's highest count.
  if (!existing) await notePeakSites(c.env, user.id)
  return c.json({ ...record, url: siteUrl(name, c.env.SUBDOMAIN) })
})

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
  type Daily = {
    dimensions: { date: string }
    sum: { requests: number; errors: number }
    quantiles: { cpuTimeP50: number }
  }
  const data = await graphql<{
    viewer?: { accounts?: { workersInvocationsAdaptive?: Daily[] }[] }
  }>(
    c.env,
    `
      query ($account: String!, $script: String!, $since: Time!, $until: Time!) {
        viewer {
          accounts(filter: { accountTag: $account }) {
            workersInvocationsAdaptive(
              limit: 1000
              orderBy: [date_ASC]
              filter: { scriptName: $script, datetime_geq: $since, datetime_leq: $until }
            ) {
              dimensions {
                date
              }
              sum {
                requests
                errors
              }
              quantiles {
                cpuTimeP50
              }
            }
          }
        }
      }
    `,
    {
      account: c.env.ACCOUNT_ID,
      script: workerName(name),
      since: from.toISOString(),
      until: until.toISOString()
    }
  )
  const rows = data?.viewer?.accounts?.[0]?.workersInvocationsAdaptive ?? []
  // One entry per day, including quiet days.
  const byDate = new Map<string, { requests: number; errors: number; cpuMs: number }>()
  for (const r of rows) {
    const d = byDate.get(r.dimensions.date) ?? { requests: 0, errors: 0, cpuMs: 0 }
    d.requests += r.sum.requests
    d.errors += r.sum.errors
    d.cpuMs = Math.max(d.cpuMs, (r.quantiles.cpuTimeP50 ?? 0) / 1000)
    byDate.set(r.dimensions.date, d)
  }
  const series = Array.from({ length: days }, (_, i) => {
    const date = new Date(since.getTime() + (i + 1) * 86_400_000).toISOString().slice(0, 10)
    return { date, ...(byDate.get(date) ?? { requests: 0, errors: 0, cpuMs: 0 }) }
  })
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

type Row = {
  key: string
  visits: number
  visitors: number
  country?: string
  lat?: number
  lon?: number
}

async function readVisits(
  env: Env,
  site: SiteRecord,
  days: number
): Promise<Record<string, Row[]> | null> {
  const queries = visitsQueries(site.name, days, {
    tag: await visitTag(env.VISIT_SALT, site.name),
    since: visitTagFrom(site),
    from: Number.isNaN(Date.parse(site.createdAt)) ? undefined : site.createdAt
  })
  try {
    const entries = await Promise.all(
      Object.entries(queries).map(async ([k, sql]) => {
        const res = await fetch(`${CF}/accounts/${env.ACCOUNT_ID}/analytics_engine/sql`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.CF_API_TOKEN}` },
          body: sql
        })
        if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`)
        const body = (await res.json()) as {
          data?: {
            key: string
            visits: string | number
            visitors?: string | number
            country?: string
            lat?: string | number
            lon?: string | number
          }[]
        }
        return [
          k,
          (body.data ?? []).map((r) => ({
            key: String(r.key),
            visits: Number(r.visits),
            visitors: Number(r.visitors ?? 0),
            ...(r.country !== undefined
              ? { country: String(r.country), lat: Number(r.lat), lon: Number(r.lon) }
              : {})
          }))
        ]
      })
    )
    return Object.fromEntries(entries)
  } catch (e) {
    console.log('visits unavailable:', (e as Error).message)
    return null
  }
}

/* ---------- customer domains (Pro) ---------- */

async function ownedSite(
  c: { env: Env; get: (k: 'user') => User },
  name: string
): Promise<SiteRecord> {
  const site = await getSite(c.env, name)
  if (!site) throw new HttpError(404, 'Publish the site first, then connect your domain.')
  if (site.owner !== c.get('user').id)
    throw new HttpError(403, 'That site belongs to someone else.')
  return site
}

app.get('/v1/sites/:name/domains', async (c) => {
  const site = await ownedSite(c, c.req.param('name'))
  const { plan } = await planFor(c.env, c.get('user'))
  return c.json({
    ready: domainsReady(c.env),
    plan,
    target: c.env.SAAS_TARGET ?? null,
    max: MAX_DOMAINS_PER_SITE,
    // Domains still waiting for their TXT proof are checked again on every look.
    domains: await Promise.all(
      (site.domains ?? []).map((h) => domainStatus(c.env, h, site.owner, site.name, plan === 'pro'))
    )
  })
})

app.post('/v1/sites/:name/domains', async (c) => {
  const user = c.get('user')
  const site = await ownedSite(c, c.req.param('name'))
  if (!domainsReady(c.env))
    throw new HttpError(
      503,
      'Custom domains aren’t switched on for Forge hosting yet.',
      'domains-off'
    )
  if ((await planFor(c.env, user, true)).plan !== 'pro')
    throw new HttpError(
      402,
      'Your own domain is part of Forge Pro. Upgrade, then connect it here.',
      'upgrade'
    )
  const body = z
    .object({ hostname: z.string().max(300) })
    .safeParse(await c.req.json().catch(() => null))
  if (!body.success) throw new HttpError(400, 'Type your domain, like www.bakery.com.')
  const checked = checkHostname(body.data.hostname, c.env)
  if ('problem' in checked) throw new HttpError(400, checked.problem)
  const domains = site.domains ?? []
  if (!domains.includes(checked.host) && (await domainCount(c.env, user.id)) >= LIMITS.pro.domains)
    throw new HttpError(
      409,
      `Forge Pro includes ${LIMITS.pro.domains} custom domains. Remove one to add another.`,
      'domain-limit'
    )
  if (!domains.includes(checked.host) && domains.length >= MAX_DOMAINS_PER_SITE)
    throw new HttpError(
      400,
      `A site can have up to ${MAX_DOMAINS_PER_SITE} domains. Remove one first.`
    )
  const status = await claimDomain(c.env, checked.host, site.name, user.id)
  if (!domains.includes(checked.host))
    await putSite(c.env, {
      ...site,
      domains: [...domains, checked.host],
      updatedAt: new Date().toISOString()
    })
  return c.json(status)
})

/** Checks a domain's TXT proof now (the app also checks on its own every half minute). */
app.post('/v1/sites/:name/domains/:host/check', async (c) => {
  const user = c.get('user')
  const site = await ownedSite(c, c.req.param('name'))
  const host = c.req.param('host').toLowerCase()
  if (!(site.domains ?? []).includes(host))
    throw new HttpError(404, 'That domain isn’t on this site.')
  if ((await planFor(c.env, user, true)).plan !== 'pro')
    throw new HttpError(
      402,
      'Your own domain is part of Forge Pro. Upgrade, then connect it here.',
      'upgrade'
    )
  return c.json(await verifyDomain(c.env, host, user.id, site.name))
})

app.delete('/v1/sites/:name/domains/:host', async (c) => {
  const site = await ownedSite(c, c.req.param('name'))
  const host = c.req.param('host').toLowerCase()
  await removeDomain(c.env, host, c.get('user').id, site.name)
  await putSite(c.env, { ...site, domains: (site.domains ?? []).filter((h) => h !== host) })
  return c.json({ ok: true })
})

/** Take a site offline and free its name. */
app.delete('/v1/sites/:name', async (c) => {
  const user = c.get('user')
  const name = c.req.param('name')
  const site = await getSite(c.env, name)
  if (!site) return c.json({ ok: true })
  if (site.owner !== user.id) throw new HttpError(403, 'That site belongs to someone else.')
  for (const host of site.domains ?? []) await removeDomain(c.env, host, user.id, name)
  await removeSiteDomains(c.env, name, user.id)
  await cf(c.env, `/workers/scripts/${workerName(name)}?force=true`, { method: 'DELETE' }).catch(
    (e) => {
      if (!/not found|10007/i.test(String(e))) throw e
    }
  )
  await c.env.SITES.delete(siteKey(name))
  await c.env.SITES.delete(ownerKey(user.id, name))
  // Its usage stays theirs up to now, even if someone else takes the name later this month.
  await endScriptUse(
    c.env,
    user.id,
    workerName(name),
    new Date(),
    isBillable(site) ? site.createdAt : undefined
  )
  await freeName(c.env, name, user.id)
  return c.json({ ok: true })
})

export { NameLock } from './name-lock'

export default {
  fetch: app.fetch,
  // Once a day: measure usage, pause free sites over the allowance, bill Pro's extra on the 1st.
  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(dailyUsageJob(env))
  }
} satisfies ExportedHandler<Env>
