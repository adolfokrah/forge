import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { type Env } from './index'
import { fakeDO, fakeKV } from './fake-kv'
import { NameLock } from './name-lock'
import { OwnerGate } from './owner-gate'
import type { SiteRecord } from './sites'
import { monthOf } from './usage'

// The Worker in process: KV in memory, GitHub and Cloudflare stubbed, no network.

const USERS: Record<string, { id: number; login: string }> = {
  ghu_owner: { id: 1, login: 'owner' },
  ghu_other: { id: 2, login: 'other' }
}
let calls: { method: string; url: string }[] = []
/** TXT records the fake DNS publishes, by name. */
let dns: Record<string, string[]> = {}
/** What Cloudflare says about any custom hostname, and about its certificate. */
let chStatus = 'pending'
let chSsl = ''
/** When true, DNS over HTTPS lookups fail. */
let dnsDown = false
/** When true, Cloudflare's custom-hostname lookups fail. */
let cfDown = false
/** When true, uploading a site's script fails. */
let uploadFails = false
let entry: string | null = null
/** The metadata of the last script uploaded. */
let uploaded: {
  compatibility_flags?: string[]
  observability?: { enabled: boolean }
  bindings?: { type: string; name: string; text?: string }[]
} | null = null
/** Request bodies sent to Cloudflare's API (GraphQL and Analytics Engine SQL). */
let sent: string[] = []

beforeEach(() => {
  calls = []
  dns = {}
  chStatus = 'pending'
  chSsl = ''
  dnsDown = false
  cfDown = false
  uploadFails = false
  uploaded = null
  sent = []
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    calls.push({ method: init?.method ?? 'GET', url })
    if (url === 'https://api.github.com/user') {
      const token = String(new Headers(init?.headers).get('Authorization')).replace('Bearer ', '')
      const u = USERS[token]
      return u ? Response.json(u) : new Response('{}', { status: 401 })
    }
    if (url.startsWith('https://api.github.com/applications/')) {
      const { access_token } = JSON.parse(String(init?.body)) as { access_token: string }
      return USERS[access_token]
        ? Response.json({ app: { client_id: 'Iv23lifZhnNgATyt20Pj' } })
        : new Response('{}', { status: 404 })
    }
    if (dnsDown && url.startsWith('https://cloudflare-dns.com/'))
      return new Response('down', { status: 503 })
    if (cfDown && url.includes('custom_hostnames/') && (init?.method ?? 'GET') === 'GET')
      return Response.json(
        { success: false, errors: [{ code: 1, message: 'down' }] },
        { status: 503 }
      )
    if (url.startsWith('https://cloudflare-dns.com/dns-query')) {
      const name = new URL(url).searchParams.get('name') ?? ''
      return Response.json({ Answer: (dns[name] ?? []).map((v) => ({ type: 16, data: `"${v}"` })) })
    }
    if (init?.method === 'PUT' && /\/workers\/scripts\/[^/]+$/.test(url)) {
      if (uploadFails)
        return Response.json(
          { success: false, errors: [{ code: 1, message: 'upload failed' }] },
          { status: 500 }
        )
      uploaded = JSON.parse(String((init.body as FormData).get('metadata')))
      entry = await ((init.body as FormData).get('forge-entry.js') as unknown as File).text()
    }
    if (url.startsWith('https://api.cloudflare.com/') && typeof init?.body === 'string')
      sent.push(init.body)
    if (url.startsWith('https://api.cloudflare.com/'))
      return Response.json({
        success: true,
        result: url.includes('custom_hostnames/')
          ? { id: 'ch', status: chStatus, ...(chSsl ? { ssl: { status: chSsl } } : {}) }
          : url.endsWith('/tails')
            ? { id: 'tail-1', url: 'wss://tail.test/1', expires_at: '2026-12-12T01:00:00Z' }
            : url.endsWith('/telemetry/query')
              ? {
                  events: {
                    events: [
                      {
                        timestamp: 10,
                        $metadata: { type: 'cf-worker-log', message: 'hi', level: 'log' }
                      },
                      {
                        timestamp: 20,
                        $metadata: { type: 'cf-worker-event' },
                        $workers: { outcome: 'ok', event: { request: { url: 'https://s.test/a' } } }
                      }
                    ]
                  }
                }
              : { id: 'x' }
      })
    throw new Error(`unexpected fetch ${url}`)
  })
})
afterEach(() => vi.unstubAllGlobals())

const env = (seed: Record<string, unknown> = {}): Env =>
  ({
    SITES: fakeKV(seed),
    NAMES: fakeDO((state) => new NameLock(state)),
    OWNERS: fakeDO((state) => new OwnerGate(state)),
    VISIT_SALT: 'salt',
    ACCOUNT_ID: 'acc',
    SUBDOMAIN: 'forge-live',
    CF_API_TOKEN: 't',
    STRIPE_SECRET_KEY: 'sk',
    GITHUB_CLIENT_SECRET: 'gh-secret',
    SAAS_ZONE_ID: 'z',
    SAAS_TARGET: 'sites.forge-app.site',
    SITES_DOMAIN: 'forge-app.site'
  }) as unknown as Env
const ctx = {
  waitUntil: () => undefined,
  passThroughOnException: () => undefined
} as unknown as ExecutionContext
const call = (e: Env, method: string, path: string, token = 'ghu_owner', body?: unknown) =>
  worker.fetch(
    new Request(`https://cloud.test${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    }),
    e,
    ctx
  )

const month = monthOf(new Date())
const site = (over: Partial<SiteRecord> = {}): SiteRecord => ({
  name: 'shop',
  owner: 1,
  ownerLogin: 'owner',
  projectId: null,
  serverBytes: 500,
  createdAt: '',
  updatedAt: '',
  ...over
})
const serverCode = {
  jwt: 'jwtjwtjwtjwt',
  worker: {
    mainModule: 'main.js',
    modules: [
      {
        name: 'main.js',
        type: 'esm',
        content: 'export default { fetch() { return new Response("hi") } }'
      }
    ],
    compatibilityDate: '2026-11-01'
  }
}
const scriptUploads = () =>
  calls.filter((c) => c.method === 'PUT' && /\/workers\/scripts\/[^/]+$/.test(c.url)).length

describe('sign-in', () => {
  it('refuses tokens that are not Forge GitHub App tokens', async () => {
    expect((await call(env(), 'GET', '/v1/sites', 'ghp_personal')).status).toBe(401)
    expect((await call(env(), 'GET', '/v1/sites', 'gho_oauthapp')).status).toBe(401)
    expect((await call(env(), 'GET', '/v1/sites')).status).toBe(200)
  })
  it('refuses a ghu_ token that was not issued to Forge’s app', async () => {
    expect((await call(env(), 'GET', '/v1/sites', 'ghu_stranger')).status).toBe(401)
  })
  it('refuses everything when it can’t check which app a sign-in came from', async () => {
    const e = { ...env(), GITHUB_CLIENT_SECRET: undefined } as unknown as Env
    expect((await call(e, 'GET', '/v1/sites')).status).toBe(503)
  })
})

describe('paused sites', () => {
  it('stay paused when published again without server code', async () => {
    const e = env({ 'site:shop': site({ paused: month, pausedFor: 'free' }), 'owner:1:shop': '1' })
    const res = await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', {
      jwt: 'jwtjwtjwtjwt',
      worker: null
    })
    expect(res.status).toBe(402)
    expect(scriptUploads()).toBe(0)
    expect((await e.SITES.get<SiteRecord>('site:shop', 'json'))?.paused).toBe(month)
  })
  it('stay paused after deleting and publishing again under any name', async () => {
    const e = env({ 'site:shop': site(), 'owner:1:shop': '1', [`over:1:${month}`]: 'free' })
    expect((await call(e, 'DELETE', '/v1/sites/shop')).status).toBe(200)
    expect(
      (await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', serverCode)).status
    ).toBe(402)
    expect(
      (await call(e, 'POST', '/v1/sites/shop-two/deploy/finish', 'ghu_owner', serverCode)).status
    ).toBe(402)
    expect(scriptUploads()).toBe(0)
  })
  it('do not stop an owner who is not over', async () => {
    const e = env()
    expect(
      (await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', serverCode)).status
    ).toBe(200)
    expect(scriptUploads()).toBe(1)
    // Server code is remembered for usage even if the site is deleted later.
    expect([...(e.SITES as unknown as { data: Map<string, string> }).data.keys()]).toContain(
      `used:1:${month}:fresh`
    )
  })
})

describe('the server entry', () => {
  const chunk = {
    name: 'assets/about-CzKGJ2wb.js',
    type: 'esm',
    content: 'export { AboutPage as component }'
  }
  const handler = 'export { createServerEntry, worker_entry_default as default };'
  it('is the module the app names when it exports a handler', async () => {
    const res = await call(env(), 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', serverCode)
    expect(res.status).toBe(200)
    expect(entry).toContain('from "./main.js"')
  })
  it('is index.js when the app named a page chunk by mistake (TanStack Start on Windows)', async () => {
    const body = {
      ...serverCode,
      worker: {
        ...serverCode.worker,
        mainModule: 'assets/about-CzKGJ2wb.js',
        modules: [chunk, { name: 'index.js', type: 'esm', content: handler }]
      }
    }
    const res = await call(env(), 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', body)
    expect(res.status).toBe(200)
    expect(entry).toContain('from "./index.js"')
    expect(entry).not.toContain('about-')
  })
  it('refuses server code with no handler at all, before anything goes live', async () => {
    const body = {
      ...serverCode,
      worker: { ...serverCode.worker, mainModule: 'index.js', modules: [chunk] }
    }
    const res = await call(env(), 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', body)
    expect(res.status).toBe(400)
    expect(((await res.json()) as { error: string }).error).toContain('no entry Forge can run')
    expect(scriptUploads()).toBe(0)
  })
})

describe('publishing', () => {
  const keys = (e: Env) => [...(e.SITES as unknown as { data: Map<string, string> }).data.keys()]
  it('counts nothing and holds no name when the upload fails', async () => {
    const e = env()
    uploadFails = true
    expect(
      (await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', serverCode)).status
    ).toBeGreaterThanOrEqual(500)
    expect(keys(e).filter((k) => k.startsWith('used:'))).toEqual([])
    uploadFails = false
    expect(
      (await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_other', serverCode)).status
    ).toBe(200)
  })
  it('keeps a published name even when someone else’s read of KV is stale', async () => {
    const e = env()
    expect(
      (await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', serverCode)).status
    ).toBe(200)
    await e.SITES.delete('site:fresh') // what a stale read sees
    expect(
      (await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_other', serverCode)).status
    ).toBe(409)
    expect(scriptUploads()).toBe(1)
  })
  it('frees the name when the site is deleted', async () => {
    const e = env()
    expect(
      (await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', serverCode)).status
    ).toBe(200)
    expect((await call(e, 'DELETE', '/v1/sites/fresh')).status).toBe(200)
    expect(
      (await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_other', serverCode)).status
    ).toBe(200)
  })
  it('keeps the counter’s bindings out of reach of an importable env', async () => {
    const e = env()
    const withFlags = (flags: string[]) => ({
      ...serverCode,
      worker: { ...serverCode.worker, compatibilityFlags: flags }
    })
    expect(
      (
        await call(
          e,
          'POST',
          '/v1/sites/fresh/deploy/finish',
          'ghu_owner',
          withFlags(['nodejs_compat'])
        )
      ).status
    ).toBe(200)
    // Never disallow_importable_env: it would also empty process.env, which sites read their secrets from.
    expect(uploaded?.compatibility_flags).toEqual(['nodejs_compat'])
    expect(
      (
        await call(e, 'POST', '/v1/sites/plain/deploy/finish', 'ghu_other', {
          jwt: 'jwtjwtjwtjwt',
          worker: null
        })
      ).status
    ).toBe(200)
    expect(uploaded?.compatibility_flags).toEqual([])
  })
})

describe('a site under a name that is now reserved', () => {
  it('stays its owner’s to update, and nobody else’s', async () => {
    const e = env({ 'site:forge-main-website': site({ name: 'forge-main-website' }) })
    const mine = (await (
      await call(e, 'GET', '/v1/names/forge-main-website', 'ghu_owner')
    ).json()) as { available: boolean; mine: boolean }
    expect(mine).toMatchObject({ available: true, mine: true })
    const theirs = (await (
      await call(e, 'GET', '/v1/names/forge-main-website', 'ghu_other')
    ).json()) as { available: boolean; reason: string }
    expect(theirs.available).toBe(false)
    expect(theirs.reason).toMatch(/reserved/)
    const start = (name: string, token: string) =>
      call(env(), 'POST', `/v1/sites/${name}/deploy/start`, token, { manifest: {} })
    expect((await start('forge-site', 'ghu_owner')).status).toBe(400)
  })
})

describe('names Forge uses itself', () => {
  const withModules = (names: string[]) => ({
    ...serverCode,
    worker: {
      ...serverCode.worker,
      modules: [
        ...serverCode.worker.modules,
        ...names.map((name) => ({ name, type: 'json', content: '{}' }))
      ]
    }
  })
  it('refuses server files named like the parts Forge adds to the upload', async () => {
    const e = env()
    for (const name of ['metadata', 'forge-entry.js', './Forge-Entry.js', 'METADATA']) {
      expect(
        (await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', withModules([name])))
          .status
      ).toBe(400)
    }
    expect(scriptUploads()).toBe(0)
    expect(
      (
        await call(
          e,
          'POST',
          '/v1/sites/fresh/deploy/finish',
          'ghu_owner',
          withModules(['data/metadata.json'])
        )
      ).status
    ).toBe(200)
  })
  it('refuses bindings named like Forge’s own, or one name used twice', async () => {
    const e = env()
    const bad = [
      { ...serverCode, bindings: { vars: { FORGE_VISITS: 'x' } } },
      { ...serverCode, secrets: { FORGE_VISIT_SALT: 'x' } },
      { ...serverCode, bindings: { images: 'FORGE_VISITS' } },
      { ...serverCode, secrets: { ASSETS: 'x' } },
      { ...serverCode, bindings: { assets: 'FILES', vars: { FILES: 'x' } } },
      { ...serverCode, bindings: { vars: { KEY: 'x' } }, secrets: { KEY: 'y' } }
    ]
    for (const body of bad)
      expect(
        (await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', body)).status
      ).toBe(400)
    expect(scriptUploads()).toBe(0)
    expect(
      (
        await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', {
          ...serverCode,
          bindings: { vars: { MODE: 'x' } },
          secrets: { KEY: 'y' }
        })
      ).status
    ).toBe(200)
  })
})

describe('analytics', () => {
  it('shows nothing from before the current owner published the name', async () => {
    const createdAt = new Date(Date.now() - 2 * 86_400_000).toISOString()
    const e = env({
      'site:shop': site({ createdAt, visitTagSince: createdAt }),
      'owner:1:shop': '1'
    })
    expect((await call(e, 'GET', '/v1/sites/shop/analytics?days=30')).status).toBe(200)
    const graphql = sent
      .map((b) => {
        try {
          return JSON.parse(b) as { variables?: { since?: string } }
        } catch {
          return null
        }
      })
      .find((b) => b?.variables?.since)
    expect(graphql?.variables?.since).toBe(createdAt)
    const sql = sent.filter((b) => b.startsWith('SELECT'))
    expect(sql.length).toBeGreaterThan(0)
    const at = createdAt.slice(0, 19).replace('T', ' ')
    for (const q of sql) expect(q).toContain(`timestamp >= toDateTime('${at}')`)
  })
})

describe('live env', () => {
  const withSecrets = {
    ...serverCode,
    secrets: { STRIPE_KEY: 'sk_live_secret' },
    bindings: { assets: null, images: null, self: [], vars: { MODE: 'prod' } }
  }
  it('records secret names and fingerprints at publish, never values', async () => {
    const e = env()
    expect(
      (await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', withSecrets)).status
    ).toBe(200)
    const saved = await e.SITES.get<SiteRecord>('site:shop', 'json')
    expect(Object.keys(saved?.env?.secrets ?? {})).toEqual(['STRIPE_KEY'])
    expect(JSON.stringify(saved)).not.toContain('sk_live_secret')
    expect(saved?.env?.vars).toEqual(['MODE'])
    const res = await call(e, 'GET', '/v1/sites/shop/env')
    expect(res.status).toBe(200)
    const body = (await res.json()) as {
      known: boolean
      server: boolean
      secrets: { name: string }[]
      vars: string[]
    }
    expect(body.known).toBe(true)
    expect(body.server).toBe(true)
    expect(body.secrets.map((s) => s.name)).toEqual(['STRIPE_KEY'])
    expect(body.vars).toEqual(['MODE'])
  })
  it('says nothing is known for a site published before it was recorded', async () => {
    const e = env({ 'site:shop': site(), 'owner:1:shop': '1' })
    const body = (await (await call(e, 'GET', '/v1/sites/shop/env')).json()) as { known: boolean }
    expect(body.known).toBe(false)
  })
  it('is only for the owner', async () => {
    const e = env({ 'site:shop': site(), 'owner:1:shop': '1' })
    expect((await call(e, 'GET', '/v1/sites/shop/env', 'ghu_other')).status).toBe(403)
    expect((await call(e, 'GET', '/v1/sites/nope/env')).status).toBe(404)
  })
})

describe('the forge-app.site address', () => {
  it('gets a route at publish and loses it when the site is deleted', async () => {
    const e = env()
    const res = await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', serverCode)
    expect(((await res.json()) as { url: string }).url).toBe('https://shop.forge-app.site')
    const made = sent.find((b) => b.includes('shop.forge-app.site/*'))
    expect(made).toContain('"script":"shop"')
    expect((await e.SITES.get<SiteRecord>('site:shop', 'json'))?.routeId).toBe('x')
    // Without an own domain, workers.dev forwards to the forge-app.site address.
    expect(uploaded?.bindings?.find((b) => b.name === 'FORGE_PRIMARY_HOST')?.text).toBe(
      'shop.forge-app.site'
    )
    await call(e, 'DELETE', '/v1/sites/shop')
    expect(
      calls.some((c) => c.method === 'DELETE' && c.url.endsWith('/zones/z/workers/routes/x'))
    ).toBe(true)
  })
  it('keeps the route of an earlier publish', async () => {
    const e = env({ 'site:shop': site({ routeId: 'old' }), 'owner:1:shop': '1' })
    await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', serverCode)
    expect(sent.some((b) => b.includes('shop.forge-app.site/*'))).toBe(false)
    expect((await e.SITES.get<SiteRecord>('site:shop', 'json'))?.routeId).toBe('old')
  })
})

describe('the free address with a live domain', () => {
  const connected = {
    'site:shop': site({ domains: ['www.shop.com'] }),
    'owner:1:shop': '1',
    'domain:www.shop.com': {
      hostname: 'www.shop.com',
      site: 'shop',
      owner: 1,
      customHostnameId: 'ch',
      routeId: 'r',
      createdAt: ''
    }
  }
  it('forwards to the domain once it is live', async () => {
    chStatus = 'active'
    chSsl = 'active'
    const e = env(connected)
    await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', serverCode)
    expect(uploaded?.bindings?.find((b) => b.name === 'FORGE_PRIMARY_HOST')?.text).toBe(
      'www.shop.com'
    )
  })
  it('stays on its forge-app.site address while the domain is still setting up', async () => {
    chStatus = 'active'
    const e = env(connected)
    await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', serverCode)
    expect(uploaded?.bindings?.find((b) => b.name === 'FORGE_PRIMARY_HOST')?.text).toBe(
      'shop.forge-app.site'
    )
  })
  it('is a name a site can’t use for itself', async () => {
    const e = env()
    const res = await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', {
      ...serverCode,
      bindings: { assets: null, images: null, self: [], vars: { FORGE_PRIMARY_HOST: 'x' } }
    })
    expect(res.status).toBe(400)
  })
})

describe('kept logs', () => {
  it('switches Workers Logs on at publish', async () => {
    const e = env()
    await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', serverCode)
    expect(uploaded?.observability?.enabled).toBe(true)
  })
  it('returns the owner’s kept events, newest first', async () => {
    const e = env({ 'site:shop': site(), 'owner:1:shop': '1' })
    const to = Date.now()
    const res = await call(e, 'GET', `/v1/sites/shop/logs?from=${to - 60_000}&to=${to}`)
    expect(res.status).toBe(200)
    const body = (await res.json()) as { events: { time: number; kind: string }[]; more: boolean }
    expect(body.events.map((x) => [x.time, x.kind])).toEqual([
      [20, 'request'],
      [10, 'log']
    ])
    expect(body.more).toBe(false)
    const q = sent.find((b) => b.includes('cloudflare-workers'))
    expect(q).toContain('"value":"shop"')
    expect((await call(e, 'GET', '/v1/sites/shop/logs', 'ghu_other')).status).toBe(403)
    expect((await call(e, 'GET', `/v1/sites/shop/logs?from=${to}&to=${to - 1}`)).status).toBe(400)
  })
})

describe('live logs', () => {
  it('opens a tail on the owner’s site and hands back its address', async () => {
    const e = env({ 'site:shop': site(), 'owner:1:shop': '1' })
    const res = await call(e, 'POST', '/v1/sites/shop/tail')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      id: 'tail-1',
      url: 'wss://tail.test/1',
      expiresAt: '2026-12-12T01:00:00Z'
    })
    expect(
      calls.some((c) => c.method === 'POST' && c.url.endsWith('/workers/scripts/shop/tails'))
    ).toBe(true)
  })
  it('closes a tail', async () => {
    const e = env({ 'site:shop': site(), 'owner:1:shop': '1' })
    expect((await call(e, 'DELETE', '/v1/sites/shop/tail/tail-1')).status).toBe(200)
    expect(calls.some((c) => c.method === 'DELETE' && c.url.endsWith('/tails/tail-1'))).toBe(true)
    expect((await call(e, 'DELETE', '/v1/sites/shop/tail/bad%20id')).status).toBe(400)
  })
  it('is only for the owner', async () => {
    const e = env({ 'site:shop': site(), 'owner:1:shop': '1' })
    expect((await call(e, 'POST', '/v1/sites/shop/tail', 'ghu_other')).status).toBe(403)
  })
})

describe('site list', () => {
  it("shows only the caller's own sites", async () => {
    const e = env({ 'owner:1:shop': '1', 'site:shop': site({ owner: 2 }) })
    const body = (await (await call(e, 'GET', '/v1/sites')).json()) as { sites: unknown[] }
    expect(body.sites).toEqual([])
  })
})

describe('domains', () => {
  const HOST = 'www.bakery.test'
  const TXT = `_forge-verify.${HOST}`
  // Both callers are on Pro: Stripe (asked fresh) has an active Forge Pro subscription.
  const onPro = (): void => {
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) =>
      String(i).includes('api.stripe.com')
        ? Response.json({
            data: [
              {
                status: 'active',
                cancel_at_period_end: false,
                items: { data: [{ price: { lookup_key: 'forge_pro_monthly' } }] }
              }
            ]
          })
        : orig(i, init)
    )
  }
  const twoSites = (seed: Record<string, unknown> = {}): Env =>
    env({
      'site:shop': site(),
      'site:squat': site({ name: 'squat', owner: 2 }),
      'customer:1': 'cus_1',
      'customer:2': 'cus_2',
      ...seed
    })
  type Status = { state: string; records: { type: string; name: string; value: string }[] }
  const add = async (e: Env, token: string, siteName: string): Promise<Status> =>
    (await (
      await call(e, 'POST', `/v1/sites/${siteName}/domains`, token, { hostname: HOST })
    ).json()) as Status
  const check = async (e: Env, token: string, siteName: string): Promise<Status> =>
    (await (
      await call(e, 'POST', `/v1/sites/${siteName}/domains/${HOST}/check`, token)
    ).json()) as Status
  const proof = (s: Status): string => s.records.find((r) => r.type === 'TXT')!.value
  const lock = (e: Env) =>
    e.SITES.get<{ owner: number; site: string; token?: string }>(`domain:${HOST}`, 'json')
  const pendingFor = (e: Env, owner: number) => e.SITES.get(`domain-pending:${HOST}:${owner}`)

  it('gives each person their own TXT record, and pending claims block nobody', async () => {
    const e = twoSites()
    onPro()
    const squatter = await add(e, 'ghu_other', 'squat')
    const owner = await add(e, 'ghu_owner', 'shop')
    expect(squatter.state).toBe('verify')
    expect(owner.state).toBe('verify')
    expect(owner.records.map((r) => [r.type, r.name])).toEqual([
      ['TXT', TXT],
      ['CNAME', HOST]
    ])
    expect(proof(owner)).not.toBe(proof(squatter))
    expect(await lock(e)).toBeNull()
    expect(calls.some((c) => c.url.includes('/custom_hostnames') && c.method === 'POST')).toBe(
      false
    )
  })

  it('a missing or wrong TXT record proves nothing', async () => {
    const e = twoSites()
    onPro()
    await add(e, 'ghu_owner', 'shop')
    expect((await check(e, 'ghu_owner', 'shop')).state).toBe('verify')
    dns[TXT] = ['forge-verify=not-the-token']
    expect((await check(e, 'ghu_owner', 'shop')).state).toBe('verify')
    expect(await lock(e)).toBeNull()
  })

  it('the right TXT record connects the domain and drops everyone else’s claims', async () => {
    const e = twoSites()
    onPro()
    await add(e, 'ghu_other', 'squat')
    const mine = await add(e, 'ghu_owner', 'shop')
    dns[TXT] = [proof(mine)]
    const done = await check(e, 'ghu_owner', 'shop')
    expect(done.state).toBe('dns')
    expect(await lock(e)).toMatchObject({
      owner: 1,
      site: 'shop',
      token: proof(mine).replace('forge-verify=', '')
    })
    expect(await pendingFor(e, 2)).toBeNull()
    expect(await pendingFor(e, 1)).toBeNull()
    expect(calls.some((c) => c.url.endsWith('/custom_hostnames') && c.method === 'POST')).toBe(true)
  })

  it('a proven domain moves only once its holder’s TXT record is gone', async () => {
    const e = twoSites({
      'site:squat': site({ name: 'squat', owner: 2, domains: [HOST] }),
      [`domain:${HOST}`]: {
        hostname: HOST,
        site: 'squat',
        owner: 2,
        customHostnameId: 'ch',
        routeId: 'rt',
        createdAt: '',
        token: 'theirs'
      }
    })
    onPro()
    const mine = await add(e, 'ghu_owner', 'shop')
    dns[TXT] = ['forge-verify=theirs', proof(mine)]
    expect((await check(e, 'ghu_owner', 'shop')).state).toBe('verify')
    expect((await lock(e))?.owner).toBe(2)
    dns[TXT] = [proof(mine)]
    expect((await check(e, 'ghu_owner', 'shop')).state).toBe('dns')
    expect((await lock(e))?.owner).toBe(1)
    expect((await e.SITES.get<SiteRecord>('site:squat', 'json'))?.domains).toEqual([])
  })

  it('never takes a domain over when the lookups fail', async () => {
    const proven = {
      hostname: HOST,
      site: 'squat',
      owner: 2,
      customHostnameId: 'ch',
      routeId: 'rt',
      createdAt: '',
      token: 'theirs'
    }
    // A failed DNS lookup proves nothing for anyone.
    const e = twoSites({
      'site:squat': site({ name: 'squat', owner: 2, domains: [HOST] }),
      [`domain:${HOST}`]: proven
    })
    onPro()
    const mine = await add(e, 'ghu_owner', 'shop')
    dns[TXT] = [proof(mine)]
    dnsDown = true
    expect((await check(e, 'ghu_owner', 'shop')).state).toBe('verify')
    expect((await lock(e))?.owner).toBe(2)
    dnsDown = false
  })

  it('a domain connected before proofs was never proven, so a proven claim takes it', async () => {
    const legacy = {
      hostname: HOST,
      site: 'squat',
      owner: 2,
      customHostnameId: 'ch',
      routeId: 'rt',
      createdAt: ''
    }
    const e = twoSites({
      'site:squat': site({ name: 'squat', owner: 2, domains: [HOST] }),
      [`domain:${HOST}`]: legacy
    })
    onPro()
    const mine = await add(e, 'ghu_owner', 'shop')
    dns[TXT] = [proof(mine)]
    // Even while it points here: being active proves nothing about who controls it.
    chStatus = 'active'
    expect((await check(e, 'ghu_owner', 'shop')).state).not.toBe('verify')
    expect((await lock(e))?.owner).toBe(1)
    // The old owner still sees it, as moved to another site, and can prove it back.
    expect((await e.SITES.get<SiteRecord>('site:squat', 'json'))?.domains).toEqual([HOST])
    const theirs = (await (
      await call(e, 'GET', '/v1/sites/squat/domains', 'ghu_other')
    ).json()) as { domains: { state: string; message: string }[] }
    expect(theirs.domains.map((d) => d.state)).toEqual(['failed'])
    expect(theirs.domains[0].message).toContain('connected to another site')
  })

  it('keeps an owner’s own domain from before proofs, and checks pending ones on every look', async () => {
    const legacy = {
      hostname: HOST,
      site: 'shop',
      owner: 1,
      customHostnameId: 'ch',
      routeId: 'rt',
      createdAt: ''
    }
    const e = env({
      'site:shop': site({ domains: [HOST] }),
      [`domain:${HOST}`]: legacy,
      'customer:1': 'cus_1'
    })
    onPro()
    const body = (await (await call(e, 'GET', '/v1/sites/shop/domains')).json()) as {
      domains: Status[]
    }
    expect(body.domains.map((d) => d.state)).toEqual(['dns'])

    const e2 = twoSites()
    const mine = await add(e2, 'ghu_owner', 'shop')
    await e2.SITES.put('site:shop', JSON.stringify(site({ domains: [HOST] })))
    dns[TXT] = [proof(mine)]
    const looked = (await (await call(e2, 'GET', '/v1/sites/shop/domains')).json()) as {
      domains: Status[]
    }
    expect(looked.domains.map((d) => d.state)).toEqual(['dns'])
    expect((await lock(e2))?.owner).toBe(1)
  })
  it('deleting a site takes down every domain routed to it, and only that site’s', async () => {
    const rec = (host: string, siteName: string, owner = 1) =>
      JSON.stringify({
        hostname: host,
        site: siteName,
        owner,
        customHostnameId: `ch-${host}`,
        routeId: `r-${host}`,
        createdAt: ''
      })
    const e = env({
      'site:shop': site({ domains: [HOST] }),
      'owner:1:shop': '1',
      'site:blog': site({ name: 'blog', domains: ['blog.bakery.test'] }),
      'owner:1:blog': '1',
      [`domain:${HOST}`]: rec(HOST, 'shop'),
      // Dropped off the site's list (two changes at once) but still routed to it.
      'domain:old.bakery.test': rec('old.bakery.test', 'shop'),
      'domain:blog.bakery.test': rec('blog.bakery.test', 'blog'),
      'domain:theirs.test': rec('theirs.test', 'shop', 2)
    })
    expect((await call(e, 'DELETE', '/v1/sites/shop')).status).toBe(200)
    expect(await e.SITES.get(`domain:${HOST}`)).toBeNull()
    expect(await e.SITES.get('domain:old.bakery.test')).toBeNull()
    expect(await e.SITES.get('domain:blog.bakery.test')).not.toBeNull()
    expect(await e.SITES.get('domain:theirs.test')).not.toBeNull()
  })
  it('deleting a site leaves a listed domain that moved to another of the owner’s sites', async () => {
    const e = env({
      'site:shop': site({ domains: [HOST] }),
      'owner:1:shop': '1',
      [`domain:${HOST}`]: JSON.stringify({
        hostname: HOST,
        site: 'blog',
        owner: 1,
        customHostnameId: 'ch',
        routeId: 'r',
        createdAt: ''
      })
    })
    expect((await call(e, 'DELETE', '/v1/sites/shop')).status).toBe(200)
    expect(await e.SITES.get(`domain:${HOST}`)).not.toBeNull()
  })
})

describe('plan limits', () => {
  const staticSite = { jwt: 'jwtjwtjwtjwt', worker: null }
  let invoiceItems: string[] = []
  const onPro = (): void => {
    invoiceItems = []
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) => {
      const url = String(i)
      if (!url.includes('api.stripe.com')) return orig(i, init)
      if (url.includes('/invoiceitems')) {
        invoiceItems.push(String(init?.body))
        return Response.json({ id: 'ii_1' })
      }
      if (url.includes('/prices')) return Response.json({ data: [] })
      return Response.json({
        data: [
          {
            status: 'active',
            cancel_at_period_end: false,
            items: { data: [{ price: { lookup_key: 'forge_pro_monthly' } }] }
          }
        ]
      })
    })
  }
  const publish = (e: Env, name: string, token = 'ghu_owner') =>
    call(e, 'POST', `/v1/sites/${name}/deploy/finish`, token, staticSite)

  it('Free hosts 1 site, and publishing it again always works', async () => {
    const e = env()
    expect((await publish(e, 'one')).status).toBe(200)
    const second = await publish(e, 'two')
    expect(second.status).toBe(402)
    expect(((await second.json()) as { code: string }).code).toBe('upgrade')
    expect(
      (await call(e, 'POST', '/v1/sites/two/deploy/start', 'ghu_owner', { manifest: {} })).status
    ).toBe(402)
    expect((await publish(e, 'one')).status).toBe(200)
  })

  it('Pro hosts more than 5 sites and pays $3 for each extra, once, on the month’s peak', async () => {
    onPro()
    const e = env({ 'customer:1': 'cus_1' })
    for (const n of ['site-a', 'site-b', 'site-c', 'site-d', 'site-e', 'site-f'])
      expect((await publish(e, n)).status).toBe(200)
    expect(await e.SITES.get(`peak-sites:${month}:1`)).toBe('6')
    expect((await call(e, 'DELETE', '/v1/sites/site-f')).status).toBe(200)
    expect(await e.SITES.get(`peak-sites:${month}:1`)).toBe('6')
    const { billExtraSites } = await import('./limits')
    await billExtraSites(e, 1, month, async () => true)
    await billExtraSites(e, 1, month, async () => true)
    expect(invoiceItems).toHaveLength(1)
    expect(new URLSearchParams(invoiceItems[0]).get('amount')).toBe('300')
  })

  it('Pro includes 2 custom domains per site', async () => {
    onPro()
    const e = env({
      'customer:1': 'cus_1',
      'site:shop': site({ domains: ['a.bakery.test', 'b.bakery.test'] }),
      'site:blog': site({ name: 'blog', domains: ['c.blog.test', 'd.blog.test'] }),
      'site:new': site({ name: 'new' }),
      'owner:1:shop': '1',
      'owner:1:blog': '1',
      'owner:1:new': '1'
    })
    // A full site refuses a third domain…
    const full = await call(e, 'POST', '/v1/sites/shop/domains', 'ghu_owner', {
      hostname: 'www.third.test'
    })
    expect(full.status).toBe(409)
    expect(((await full.json()) as { code: string }).code).toBe('domain-limit')
    // …while another site still gets its own two, whatever the others use.
    const other = await call(e, 'POST', '/v1/sites/new/domains', 'ghu_owner', {
      hostname: 'www.new.test'
    })
    expect(other.status).toBe(200)
    // The bare domain comes with it, and the pair counts as one of the site's two.
    const saved = async (): Promise<string[] | undefined> =>
      (await e.SITES.get<SiteRecord>('site:new', 'json'))?.domains
    expect(await saved()).toEqual(['www.new.test', 'new.test'])
    const second = await call(e, 'POST', '/v1/sites/new/domains', 'ghu_owner', {
      hostname: 'other.test'
    })
    expect(second.status).toBe(200)
    expect(await saved()).toEqual(['www.new.test', 'new.test', 'other.test', 'www.other.test'])
    // Removing either half removes both.
    const gone = await call(e, 'DELETE', '/v1/sites/new/domains/new.test', 'ghu_owner')
    expect(gone.status).toBe(200)
    expect(await saved()).toEqual(['other.test', 'www.other.test'])
  })

  it('stops an account at its custom domain ceiling, across all its sites', async () => {
    onPro()
    const seed: Record<string, unknown> = { 'customer:1': 'cus_1' }
    // Ten full sites hold the account's 20 domains; an eleventh, empty site is refused.
    for (let i = 0; i < 10; i++) {
      seed[`site:s${i}`] = site({ name: `s${i}`, domains: [`a.s${i}.test`, `b.s${i}.test`] })
      seed[`owner:1:s${i}`] = '1'
    }
    seed['site:last'] = site({ name: 'last' })
    seed['owner:1:last'] = '1'
    const res = await call(env(seed), 'POST', '/v1/sites/last/domains', 'ghu_owner', {
      hostname: 'www.last.test'
    })
    expect(res.status).toBe(409)
    expect(((await res.json()) as { code: string }).code).toBe('domain-limit')
  })

  it('tells the app how many sites and domains are used', async () => {
    onPro()
    const e = env({
      'customer:1': 'cus_1',
      'site:shop': site({ domains: ['a.bakery.test'] }),
      'owner:1:shop': '1'
    })
    const body = (await (await call(e, 'GET', '/v1/billing?fresh=1')).json()) as {
      sites: { used: number; included: number; extraPrice: number }
      domains: { used: number; included: number }
    }
    expect(body.sites).toEqual({ used: 1, included: 5, extraPrice: 300 })
    expect(body.domains).toEqual({ used: 1, included: 2 })
  })
})

describe('Store installer links', () => {
  const file = 'Forge-Setup-0.2.7-x64.exe'
  const github = `https://github.com/adolfokrah/forge/releases/download/v0.2.7/${file}`
  const serving = (): void => {
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) => {
      const url = String(i instanceof Request ? i.url : i)
      if (url === github)
        return new Response(init?.method === 'HEAD' ? null : 'EXE BYTES', {
          status: new Headers(init?.headers).get('Range') ? 206 : 200,
          headers: { 'Content-Length': '9', 'Accept-Ranges': 'bytes', ETag: '"v1"' }
        })
      return orig(i, init)
    })
  }

  it('streams the release file without a redirect, as a download', async () => {
    serving()
    const res = await worker.fetch(
      new Request(`https://cloud.test/store/0.2.7/${file}`),
      env(),
      ctx
    )
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toBe('application/octet-stream')
    expect(res.headers.get('Content-Disposition')).toBe(`attachment; filename="${file}"`)
    expect(res.headers.get('Content-Length')).toBe('9')
    expect(await res.text()).toBe('EXE BYTES')
  })

  it('answers HEAD and range requests, and knows only the Windows installers', async () => {
    serving()
    const head = await worker.fetch(
      new Request(`https://cloud.test/store/0.2.7/${file}`, { method: 'HEAD' }),
      env(),
      ctx
    )
    expect(head.status).toBe(200)
    expect(await head.text()).toBe('')
    const part = await worker.fetch(
      new Request(`https://cloud.test/store/0.2.7/${file}`, { headers: { Range: 'bytes=0-3' } }),
      env(),
      ctx
    )
    expect(part.status).toBe(206)
    const odd = await worker.fetch(
      new Request('https://cloud.test/store/0.2.7/Forge-0.2.7-arm64.dmg'),
      env(),
      ctx
    )
    expect(odd.status).toBe(404)
    expect(calls.some((c) => c.url.endsWith('.dmg'))).toBe(false)
  })
})

describe('what one person can make Forge Cloud do', () => {
  const staticSite = { jwt: 'jwtjwtjwtjwt', worker: null }
  const onPro = (): void => {
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) => {
      if (!String(i).includes('api.stripe.com')) return orig(i, init)
      return Response.json({
        data: [
          {
            status: 'active',
            cancel_at_period_end: false,
            items: { data: [{ price: { lookup_key: 'forge_pro_monthly' } }] }
          }
        ]
      })
    })
  }

  it('keeps a freed name’s kept logs from whoever takes the name next', async () => {
    const createdAt = new Date(Date.now() - 10 * 60_000).toISOString()
    const e = env({ 'site:shop': site({ createdAt }), 'owner:1:shop': '1' })
    const res = await call(e, 'GET', `/v1/sites/shop/logs?from=${Date.now() - 3 * 86_400_000}`)
    expect(res.status).toBe(200)
    const query = JSON.parse(sent.find((b) => b.includes('cloudflare-workers')) ?? '{}') as {
      timeframe: { from: number }
    }
    expect(query.timeframe.from).toBe(Date.parse(createdAt))
  })

  it('fits only one of two first publishes sent at once under Free', async () => {
    const e = env()
    const both = await Promise.all(
      ['one', 'two'].map((n) =>
        call(e, 'POST', `/v1/sites/${n}/deploy/finish`, 'ghu_owner', staticSite)
      )
    )
    expect(both.map((r) => r.status).sort()).toEqual([200, 402])
    // Deleting the site gives its slot back.
    const kept = both[0].status === 200 ? 'one' : 'two'
    expect((await call(e, 'DELETE', `/v1/sites/${kept}`)).status).toBe(200)
    expect(
      (await call(e, 'POST', '/v1/sites/three/deploy/finish', 'ghu_owner', staticSite)).status
    ).toBe(200)
  })

  it('gives the slot back when the upload fails', async () => {
    const e = env()
    uploadFails = true
    expect(
      (await call(e, 'POST', '/v1/sites/one/deploy/finish', 'ghu_owner', staticSite)).status
    ).toBe(502)
    uploadFails = false
    expect(
      (await call(e, 'POST', '/v1/sites/two/deploy/finish', 'ghu_owner', staticSite)).status
    ).toBe(200)
  })

  it('lets one first publish of a new site run at a time', async () => {
    const e = env()
    // The first publish is held at its upload until the second one has been answered.
    let reached = (): void => undefined
    let release = (): void => undefined
    const uploading = new Promise<void>((r) => (reached = r))
    const held = new Promise<void>((r) => (release = r))
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === 'PUT' && /\/workers\/scripts\/[^/]+$/.test(String(i))) {
        reached()
        await held
      }
      return orig(i, init)
    })
    const publish = async (): Promise<Response> =>
      call(e, 'POST', '/v1/sites/one/deploy/finish', 'ghu_owner', staticSite)
    const first = publish()
    await uploading
    const second = await publish()
    expect(second.status).toBe(409)
    expect(((await second.json()) as { code: string }).code).toBe('busy')
    release()
    expect((await first).status).toBe(200)
    vi.stubGlobal('fetch', orig)
    // The refused one freed nothing: the slot is still taken, and the site publishes again.
    expect(
      (await call(e, 'POST', '/v1/sites/two/deploy/finish', 'ghu_owner', staticSite)).status
    ).toBe(402)
    expect(
      (await call(e, 'POST', '/v1/sites/one/deploy/finish', 'ghu_owner', staticSite)).status
    ).toBe(200)
  })

  it('counts a new site named "constructor" against the Free limit', async () => {
    const e = env({ 'site:shop': site(), 'owner:1:shop': '1' })
    expect(
      (await call(e, 'POST', '/v1/sites/constructor/deploy/finish', 'ghu_owner', staticSite)).status
    ).toBe(402)
  })

  it('remembers a Pro month when a publish can end up on the bill', async () => {
    const month = new Date().toISOString().slice(0, 7)
    onPro()
    const pro = env({ 'customer:1': 'cus_1' })
    expect(
      (await call(pro, 'POST', '/v1/sites/one/deploy/finish', 'ghu_owner', staticSite)).status
    ).toBe(200)
    expect(await pro.SITES.get(`pro-month:1:${month}`)).toBe('1')
  })

  it('remembers no Pro month for someone on Free', async () => {
    const month = new Date().toISOString().slice(0, 7)
    const free = env()
    expect(
      (await call(free, 'POST', '/v1/sites/one/deploy/finish', 'ghu_owner', staticSite)).status
    ).toBe(200)
    expect(await free.SITES.get(`pro-month:1:${month}`)).toBeNull()
  })

  it('saves a publish after a domain change that is still being saved, keeping both', async () => {
    onPro()
    const e = env({ 'customer:1': 'cus_1', 'site:shop': site(), 'owner:1:shop': '1' })
    // The domain change is held at its DNS lookup, with the owner's lock taken.
    let reached = (): void => undefined
    let release = (): void => undefined
    const lookingUp = new Promise<void>((r) => (reached = r))
    const held = new Promise<void>((r) => (release = r))
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) => {
      if (String(i).includes('_forge-verify.www.a.test')) {
        reached()
        await held
      }
      return orig(i, init)
    })
    // Tells when the publish has asked for the lock and found it taken.
    let refused = (): void => undefined
    const waiting = new Promise<void>((r) => (refused = r))
    const gate = e.OWNERS
    e.OWNERS = {
      idFromName: gate.idFromName,
      get: (id: DurableObjectId) => {
        const stub = gate.get(id)
        return {
          fetch: async (input: string, init: RequestInit) => {
            const res = await stub.fetch(input, init)
            const { op } = JSON.parse(String(init.body)) as { op: string }
            if (op === 'lock' && !(await res.clone().json())) refused()
            return res
          }
        }
      }
    } as unknown as DurableObjectNamespace
    const domain = call(e, 'POST', '/v1/sites/shop/domains', 'ghu_owner', {
      hostname: 'www.a.test'
    })
    await lookingUp
    const publish = call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', {
      ...staticSite,
      projectId: 'p-new'
    })
    await waiting
    release()
    expect((await domain).status).toBe(200)
    expect((await publish).status).toBe(200)
    const saved = await e.SITES.get<SiteRecord>('site:shop', 'json')
    // Both are there: the domain that was being saved, and what the publish changed.
    expect(saved?.domains).toEqual(['www.a.test', 'a.test'])
    expect(saved?.projectId).toBe('p-new')
  })

  it('saves one change to a site’s domains at a time', async () => {
    onPro()
    const e = env({ 'customer:1': 'cus_1', 'site:shop': site(), 'owner:1:shop': '1' })
    // The first change is held at its DNS lookup until the second one has been answered.
    let reached = (): void => undefined
    let release = (): void => undefined
    const lookingUp = new Promise<void>((r) => (reached = r))
    const held = new Promise<void>((r) => (release = r))
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) => {
      if (String(i).includes('_forge-verify.www.a.test')) {
        reached()
        await held
      }
      return orig(i, init)
    })
    const add = async (hostname: string): Promise<Response> =>
      call(e, 'POST', '/v1/sites/shop/domains', 'ghu_owner', { hostname })
    const first = add('www.a.test')
    await lookingUp
    const second = await add('www.b.test')
    expect(second.status).toBe(409)
    expect(((await second.json()) as { code: string }).code).toBe('busy')
    release()
    expect((await first).status).toBe(200)
    // The one that went through is saved whole (the domain and its pair).
    expect((await e.SITES.get<SiteRecord>('site:shop', 'json'))?.domains).toEqual([
      'www.a.test',
      'a.test'
    ])
    // With the first one saved, the next change goes through.
    expect((await add('www.b.test')).status).toBe(200)
  })

  it('keeps a domain that was connected while a publish ran', async () => {
    const e = env({ 'site:shop': site(), 'owner:1:shop': '1' })
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) => {
      // While the script uploads, a domain lands on the record.
      if (init?.method === 'PUT' && /\/workers\/scripts\/[^/]+$/.test(String(i)))
        await e.SITES.put('site:shop', JSON.stringify(site({ domains: ['www.shop.test'] })))
      return orig(i, init)
    })
    expect(
      (await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', staticSite)).status
    ).toBe(200)
    expect((await e.SITES.get<SiteRecord>('site:shop', 'json'))?.domains).toEqual(['www.shop.test'])
  })

  it('stops asking GitHub about sign-ins from a network over its limit', async () => {
    let allowed = true
    const e = {
      ...env(),
      SIGNIN_LIMIT: { limit: async () => ({ success: allowed }) }
    } as unknown as Env
    expect((await call(e, 'GET', '/v1/sites')).status).toBe(200)
    allowed = false
    const before = calls.length
    expect((await call(e, 'GET', '/v1/sites', 'ghu_made_up')).status).toBe(429)
    expect(calls.slice(before).some((c) => c.url.includes('api.github.com'))).toBe(false)
    // A sign-in Forge already knows needs no check, so it still works.
    expect((await call(e, 'GET', '/v1/sites')).status).toBe(200)
  })

  it('counts nothing from a network over its limit, and answers the same', async () => {
    let allowed = false
    const rows: unknown[] = []
    const e = {
      ...env(),
      COUNT_LIMIT: { limit: async () => ({ success: allowed }) },
      FORGE_USAGE: { writeDataPoint: (p: unknown) => void rows.push(p) }
    } as unknown as Env
    const beat = {
      id: '11111111-1111-4111-8111-111111111111',
      version: '0.4.7',
      os: 'mac',
      arch: 'arm64',
      aiReady: true,
      agent: 'claude',
      published: false
    }
    expect((await call(e, 'POST', '/v1/heartbeat', 'ghu_owner', beat)).status).toBe(204)
    expect(rows).toHaveLength(0)
    allowed = true
    expect((await call(e, 'POST', '/v1/heartbeat', 'ghu_owner', beat)).status).toBe(204)
    expect(rows).toHaveLength(1)
  })

  it('answers 404 for a download named like something every object has', async () => {
    const e = env()
    for (const target of ['constructor', 'toString', 'hasOwnProperty'])
      expect((await call(e, 'GET', `/download/${target}`)).status).toBe(404)
  })

  it('keeps Stripe’s own words out of the answer', async () => {
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) =>
      String(i).includes('api.stripe.com')
        ? Response.json({ error: { message: 'No such customer: cus_secret' } }, { status: 400 })
        : orig(i, init)
    )
    const res = await call(env({ 'customer:1': 'cus_secret' }), 'GET', '/v1/billing?fresh=1')
    expect(res.status).toBe(502)
    expect(await res.text()).not.toContain('cus_secret')
  })
})
