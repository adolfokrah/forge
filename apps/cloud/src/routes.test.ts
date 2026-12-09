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
/** TXT records the fake DNS publishes, by name. */
let dns: Record<string, string[]> = {}
/** What Cloudflare says about any custom hostname. */
let chStatus = 'pending'
/** When true, DNS over HTTPS lookups fail. */
let dnsDown = false
/** When true, Cloudflare's custom-hostname lookups fail. */
let cfDown = false

beforeEach(() => {
  calls = []
  dns = {}
  chStatus = 'pending'
  dnsDown = false
  cfDown = false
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
      return USERS[access_token] ? Response.json({ app: { client_id: 'Iv23lifZhnNgATyt20Pj' } }) : new Response('{}', { status: 404 })
    }
    if (dnsDown && url.startsWith('https://cloudflare-dns.com/')) return new Response('down', { status: 503 })
    if (cfDown && url.includes('custom_hostnames/') && (init?.method ?? 'GET') === 'GET')
      return Response.json({ success: false, errors: [{ code: 1, message: 'down' }] }, { status: 503 })
    if (url.startsWith('https://cloudflare-dns.com/dns-query')) {
      const name = new URL(url).searchParams.get('name') ?? ''
      return Response.json({ Answer: (dns[name] ?? []).map((v) => ({ type: 16, data: `"${v}"` })) })
    }
    if (url.startsWith('https://api.cloudflare.com/'))
      return Response.json({ success: true, result: url.includes('custom_hostnames/') ? { id: 'ch', status: chStatus } : { id: 'x' } })
    throw new Error(`unexpected fetch ${url}`)
  })
})
afterEach(() => vi.unstubAllGlobals())

const env = (seed: Record<string, unknown> = {}): Env =>
  ({ SITES: fakeKV(seed), VISIT_SALT: 'salt', ACCOUNT_ID: 'acc', SUBDOMAIN: 'forge-live', CF_API_TOKEN: 't', STRIPE_SECRET_KEY: 'sk', GITHUB_CLIENT_SECRET: 'gh-secret', SAAS_ZONE_ID: 'z', SAAS_TARGET: 'sites.forge-app.site' }) as unknown as Env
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
  const HOST = 'www.bakery.test'
  const TXT = `_forge-verify.${HOST}`
  // Both callers are on Pro: Stripe (asked fresh) has an active Forge Pro subscription.
  const onPro = (): void => {
    const orig = globalThis.fetch
    vi.stubGlobal('fetch', async (i: RequestInfo | URL, init?: RequestInit) =>
      String(i).includes('api.stripe.com')
        ? Response.json({ data: [{ status: 'active', cancel_at_period_end: false, items: { data: [{ price: { lookup_key: 'forge_pro_monthly' } }] } }] })
        : orig(i, init)
    )
  }
  const twoSites = (seed: Record<string, unknown> = {}): Env =>
    env({ 'site:shop': site(), 'site:squat': site({ name: 'squat', owner: 2 }), 'customer:1': 'cus_1', 'customer:2': 'cus_2', ...seed })
  type Status = { state: string; records: { type: string; name: string; value: string }[] }
  const add = async (e: Env, token: string, siteName: string): Promise<Status> =>
    (await (await call(e, 'POST', `/v1/sites/${siteName}/domains`, token, { hostname: HOST })).json()) as Status
  const check = async (e: Env, token: string, siteName: string): Promise<Status> =>
    (await (await call(e, 'POST', `/v1/sites/${siteName}/domains/${HOST}/check`, token)).json()) as Status
  const proof = (s: Status): string => s.records.find((r) => r.type === 'TXT')!.value
  const lock = (e: Env) => e.SITES.get<{ owner: number; site: string; token?: string }>(`domain:${HOST}`, 'json')
  const pendingFor = (e: Env, owner: number) => e.SITES.get(`domain-pending:${HOST}:${owner}`)

  it('gives each person their own TXT record, and pending claims block nobody', async () => {
    const e = twoSites()
    onPro()
    const squatter = await add(e, 'ghu_other', 'squat')
    const owner = await add(e, 'ghu_owner', 'shop')
    expect(squatter.state).toBe('verify')
    expect(owner.state).toBe('verify')
    expect(owner.records.map((r) => [r.type, r.name])).toEqual([['TXT', TXT], ['CNAME', HOST]])
    expect(proof(owner)).not.toBe(proof(squatter))
    expect(await lock(e)).toBeNull()
    expect(calls.some((c) => c.url.includes('/custom_hostnames') && c.method === 'POST')).toBe(false)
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
    expect(await lock(e)).toMatchObject({ owner: 1, site: 'shop', token: proof(mine).replace('forge-verify=', '') })
    expect(await pendingFor(e, 2)).toBeNull()
    expect(await pendingFor(e, 1)).toBeNull()
    expect(calls.some((c) => c.url.endsWith('/custom_hostnames') && c.method === 'POST')).toBe(true)
  })

  it('a proven domain moves only once its holder’s TXT record is gone', async () => {
    const e = twoSites({
      'site:squat': site({ name: 'squat', owner: 2, domains: [HOST] }),
      [`domain:${HOST}`]: { hostname: HOST, site: 'squat', owner: 2, customHostnameId: 'ch', routeId: 'rt', createdAt: '', token: 'theirs' }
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
    const proven = { hostname: HOST, site: 'squat', owner: 2, customHostnameId: 'ch', routeId: 'rt', createdAt: '', token: 'theirs' }
    // A failed DNS lookup proves nothing for anyone.
    let e = twoSites({ 'site:squat': site({ name: 'squat', owner: 2, domains: [HOST] }), [`domain:${HOST}`]: proven })
    onPro()
    let mine = await add(e, 'ghu_owner', 'shop')
    dns[TXT] = [proof(mine)]
    dnsDown = true
    expect((await check(e, 'ghu_owner', 'shop')).state).toBe('verify')
    expect((await lock(e))?.owner).toBe(2)
    dnsDown = false
    // A domain from before proofs whose Cloudflare status can't be read stays with its holder.
    e = twoSites({ 'site:squat': site({ name: 'squat', owner: 2, domains: [HOST] }), [`domain:${HOST}`]: { ...proven, token: undefined } })
    mine = await add(e, 'ghu_owner', 'shop')
    dns[TXT] = [proof(mine)]
    cfDown = true
    expect((await check(e, 'ghu_owner', 'shop')).state).toBe('verify')
    expect((await lock(e))?.owner).toBe(2)
    cfDown = false
    expect((await check(e, 'ghu_owner', 'shop')).state).toBe('dns')
    expect((await lock(e))?.owner).toBe(1)
  })

  it('a domain connected before proofs moves only while it isn’t pointing here', async () => {
    const legacy = { hostname: HOST, site: 'squat', owner: 2, customHostnameId: 'ch', routeId: 'rt', createdAt: '' }
    const e = twoSites({ 'site:squat': site({ name: 'squat', owner: 2, domains: [HOST] }), [`domain:${HOST}`]: legacy })
    onPro()
    const mine = await add(e, 'ghu_owner', 'shop')
    dns[TXT] = [proof(mine)]
    chStatus = 'active'
    expect((await check(e, 'ghu_owner', 'shop')).state).toBe('verify')
    expect((await lock(e))?.owner).toBe(2)
    chStatus = 'pending'
    expect((await check(e, 'ghu_owner', 'shop')).state).toBe('dns')
    expect((await lock(e))?.owner).toBe(1)
  })

  it('keeps an owner’s own domain from before proofs, and checks pending ones on every look', async () => {
    const legacy = { hostname: HOST, site: 'shop', owner: 1, customHostnameId: 'ch', routeId: 'rt', createdAt: '' }
    const e = env({ 'site:shop': site({ domains: [HOST] }), [`domain:${HOST}`]: legacy, 'customer:1': 'cus_1' })
    onPro()
    const body = (await (await call(e, 'GET', '/v1/sites/shop/domains')).json()) as { domains: Status[] }
    expect(body.domains.map((d) => d.state)).toEqual(['dns'])

    const e2 = twoSites()
    const mine = await add(e2, 'ghu_owner', 'shop')
    await e2.SITES.put('site:shop', JSON.stringify(site({ domains: [HOST] })))
    dns[TXT] = [proof(mine)]
    const looked = (await (await call(e2, 'GET', '/v1/sites/shop/domains')).json()) as { domains: Status[] }
    expect(looked.domains.map((d) => d.state)).toEqual(['dns'])
    expect((await lock(e2))?.owner).toBe(1)
  })
})
