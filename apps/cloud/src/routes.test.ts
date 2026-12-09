import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { type Env } from './index'
import { fakeKV } from './fake-kv'
import type { SiteRecord } from './sites'
import { monthOf } from './usage'

// The Worker in process: KV in memory, GitHub and Cloudflare stubbed, no network.

const USERS: Record<string, { id: number; login: string }> = {
  ghu_owner: { id: 1, login: 'owner' },
  ghu_other: { id: 2, login: 'other' }
}
let calls: { method: string; url: string }[] = []

beforeEach(() => {
  calls = []
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    calls.push({ method: init?.method ?? 'GET', url })
    if (url === 'https://api.github.com/user') {
      const token = String(new Headers(init?.headers).get('Authorization')).replace('Bearer ', '')
      const u = USERS[token]
      return u ? Response.json(u) : new Response('{}', { status: 401 })
    }
    if (url.startsWith('https://api.cloudflare.com/'))
      return Response.json({ success: true, result: url.includes('custom_hostnames/') ? { id: 'ch', status: 'pending' } : { id: 'x' } })
    throw new Error(`unexpected fetch ${url}`)
  })
})
afterEach(() => vi.unstubAllGlobals())

const env = (seed: Record<string, unknown> = {}): Env =>
  ({ SITES: fakeKV(seed), VISIT_SALT: 'salt', ACCOUNT_ID: 'acc', SUBDOMAIN: 'forge-live', CF_API_TOKEN: 't', STRIPE_SECRET_KEY: 'sk', SAAS_ZONE_ID: 'z', SAAS_TARGET: 'sites.forge-app.site' }) as unknown as Env
const ctx = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext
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
  name: 'shop', owner: 1, ownerLogin: 'owner', projectId: null, serverBytes: 500, createdAt: '', updatedAt: '', ...over
})
const serverCode = {
  jwt: 'jwtjwtjwtjwt',
  worker: {
    mainModule: 'main.js',
    modules: [{ name: 'main.js', type: 'esm', content: 'export default { fetch() { return new Response("hi") } }' }],
    compatibilityDate: '2026-11-01'
  }
}
const scriptUploads = () => calls.filter((c) => c.method === 'PUT' && /\/workers\/scripts\/[^/]+$/.test(c.url)).length

describe('sign-in', () => {
  it('refuses tokens that are not Forge GitHub App tokens', async () => {
    expect((await call(env(), 'GET', '/v1/sites', 'ghp_personal')).status).toBe(401)
    expect((await call(env(), 'GET', '/v1/sites', 'gho_oauthapp')).status).toBe(401)
    expect((await call(env(), 'GET', '/v1/sites')).status).toBe(200)
  })
})

describe('paused sites', () => {
  it('stay paused when published again without server code', async () => {
    const e = env({ 'site:shop': site({ paused: month, pausedFor: 'free' }), 'owner:1:shop': '1' })
    const res = await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', { jwt: 'jwtjwtjwtjwt', worker: null })
    expect(res.status).toBe(402)
    expect(scriptUploads()).toBe(0)
    expect((await e.SITES.get<SiteRecord>('site:shop', 'json'))?.paused).toBe(month)
  })
  it('stay paused after deleting and publishing again under any name', async () => {
    const e = env({ 'site:shop': site(), 'owner:1:shop': '1', [`over:1:${month}`]: 'free' })
    expect((await call(e, 'DELETE', '/v1/sites/shop')).status).toBe(200)
    expect((await call(e, 'POST', '/v1/sites/shop/deploy/finish', 'ghu_owner', serverCode)).status).toBe(402)
    expect((await call(e, 'POST', '/v1/sites/shop-two/deploy/finish', 'ghu_owner', serverCode)).status).toBe(402)
    expect(scriptUploads()).toBe(0)
  })
  it('do not stop an owner who is not over', async () => {
    const e = env()
    expect((await call(e, 'POST', '/v1/sites/fresh/deploy/finish', 'ghu_owner', serverCode)).status).toBe(200)
    expect(scriptUploads()).toBe(1)
    // Server code is remembered for usage even if the site is deleted later.
    expect([...(e.SITES as unknown as { data: Map<string, string> }).data.keys()]).toContain(`used:1:${month}:fresh`)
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
  const claim = (createdAt: string) => ({
    hostname: 'www.bakery.test', site: 'squat', owner: 2, customHostnameId: 'ch', routeId: 'rt', createdAt
  })
  // The caller is on Pro: Stripe (asked fresh) has an active Forge Pro subscription.
  const onPro = (): void => {
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) =>
      String(i).includes('api.stripe.com')
        ? Response.json({ data: [{ status: 'active', cancel_at_period_end: false, items: { data: [{ price: { lookup_key: 'forge_pro_monthly' } }] } }] })
        : orig(i, init)
    )
  }
  it("an unconfirmed claim older than 72 hours no longer locks the real owner out", async () => {
    const e = env({
      'site:shop': site(), 'site:squat': site({ name: 'squat', owner: 2, domains: ['www.bakery.test'] }),
      'domain:www.bakery.test': claim(new Date(Date.now() - 80 * 3_600_000).toISOString())
    })
    await e.SITES.put('customer:1', 'cus_1')
    onPro()
    const res = await call(e, 'POST', '/v1/sites/shop/domains', 'ghu_owner', { hostname: 'www.bakery.test' })
    expect(res.status).toBe(200)
    expect((await e.SITES.get<{ owner: number }>('domain:www.bakery.test', 'json'))?.owner).toBe(1)
    expect((await e.SITES.get<SiteRecord>('site:squat', 'json'))?.domains).toEqual([])
  })
  it('a recent claim still blocks others', async () => {
    const e = env({ 'site:shop': site(), 'domain:www.bakery.test': claim(new Date().toISOString()), 'customer:1': 'cus_1' })
    onPro()
    expect((await call(e, 'POST', '/v1/sites/shop/domains', 'ghu_owner', { hostname: 'www.bakery.test' })).status).toBe(409)
  })
})
