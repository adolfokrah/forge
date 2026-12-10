import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { type Env } from './index'
import { fakeDO, fakeKV } from './fake-kv'
import { NameLock } from './name-lock'
import {
  HEARTBEATS_PER_NETWORK,
  isAdmin,
  newInstallsByDay,
  percentYes,
  recordHeartbeat,
  usageQueries,
  type HeartbeatBody
} from './usage-stats'

// Anonymous usage: one heartbeat a day per install, totals only for Forge's admins.

let points: { indexes?: string[]; blobs?: string[]; doubles?: number[] }[] = []
let stripeCalls: string[] = []

beforeEach(() => {
  points = []
  stripeCalls = []
  vi.stubGlobal('caches', {
    default: { match: async () => new Response('0.1.4'), put: async () => undefined }
  })
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    if (url === 'https://api.github.com/user') {
      const token = String(new Headers(init?.headers).get('Authorization')).replace('Bearer ', '')
      const users: Record<string, { id: number; login: string }> = {
        ghu_admin: { id: 37264779, login: 'admin' },
        ghu_other: { id: 2, login: 'other' }
      }
      return users[token] ? Response.json(users[token]) : new Response('{}', { status: 401 })
    }
    if (url.startsWith('https://api.github.com/applications/'))
      return Response.json({ app: { client_id: 'Iv23lifZhnNgATyt20Pj' } })
    if (url.startsWith('https://api.github.com/repos/adolfokrah/forge/releases'))
      return Response.json([
        {
          tag_name: 'v0.1.4',
          draft: false,
          assets: [{ name: 'Forge-0.1.4-arm64.dmg', download_count: 12 }]
        }
      ])
    if (url.startsWith('https://api.stripe.com/v1/subscriptions')) {
      stripeCalls.push(url)
      return Response.json({
        has_more: false,
        data: [
          {
            id: 'sub_1',
            customer: 'cus_a',
            items: {
              data: [
                {
                  quantity: 1,
                  price: {
                    unit_amount: 900,
                    currency: 'usd',
                    recurring: { interval: 'month', interval_count: 1 }
                  }
                }
              ]
            }
          },
          {
            id: 'sub_2',
            customer: 'cus_b',
            items: {
              data: [
                {
                  quantity: 1,
                  price: {
                    unit_amount: 10800,
                    currency: 'usd',
                    recurring: { interval: 'year', interval_count: 1 }
                  }
                }
              ]
            }
          }
        ]
      })
    }
    if (url.startsWith('https://api.stripe.com/v1/invoices')) {
      stripeCalls.push(url)
      return Response.json({
        has_more: false,
        data: [
          { id: 'in_1', amount_paid: 900, created: Math.floor(Date.now() / 1000) - 60 },
          { id: 'in_2', amount_paid: 300, created: Math.floor(Date.now() / 1000) - 60 }
        ]
      })
    }
    if (url.endsWith('/analytics_engine/sql')) {
      const q = String(init?.body)
      if (q.includes('forge_usage')) {
        if (q.includes('min(timestamp)'))
          return Response.json({
            data: [
              { key: 'a', count: new Date().toISOString().slice(0, 10) + ' 08:00:00' },
              { key: 'b', count: '2020-01-01 00:00:00' }
            ]
          })
        if (q.includes('toStartOfDay'))
          return Response.json({ data: [{ key: '2026-12-10 00:00:00', count: '4' }] })
        if (q.includes('blob5'))
          return Response.json({
            data: [
              { key: '1', count: '3' },
              { key: '0', count: '1' }
            ]
          })
        if (q.includes("'all'")) return Response.json({ data: [{ key: 'all', count: '4' }] })
        return Response.json({ data: [{ key: 'x', count: '2' }] })
      }
      return Response.json({ data: [] })
    }
    throw new Error(`unexpected fetch ${url}`)
  })
})
afterEach(() => vi.unstubAllGlobals())

const env = (seed: Record<string, unknown> = {}): Env =>
  ({
    SITES: fakeKV(seed),
    NAMES: fakeDO((state) => new NameLock(state)),
    VISIT_SALT: 'salt',
    ACCOUNT_ID: 'acc',
    CF_API_TOKEN: 't',
    STRIPE_SECRET_KEY: 'k',
    GITHUB_CLIENT_SECRET: 'gh-secret',
    ADMIN_GITHUB_IDS: '37264779',
    FORGE_USAGE: { writeDataPoint: (p: (typeof points)[number]) => points.push(p) }
  }) as unknown as Env
const ctx = {
  waitUntil: () => undefined,
  passThroughOnException: () => undefined
} as unknown as ExecutionContext

const ID = '3b1f2c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d'
const beat = (over: Partial<HeartbeatBody> = {}): HeartbeatBody => ({
  id: ID,
  version: '0.1.4',
  os: 'mac',
  arch: 'arm64',
  aiReady: true,
  agent: 'claude',
  published: false,
  ...over
})
const post = (e: Env, body: unknown, ip = '203.0.113.9') =>
  worker.fetch(
    new Request('https://cloud.test/v1/heartbeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': ip },
      body: JSON.stringify(body)
    }),
    e,
    ctx
  )
const get = (e: Env, path: string, token?: string) =>
  worker.fetch(
    new Request(`https://cloud.test${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    }),
    e,
    ctx
  )

describe('heartbeat', () => {
  it('needs no sign-in, writes one anonymous row and stores no address', async () => {
    const e = env()
    const res = await post(e, beat())
    expect(res.status).toBe(204)
    expect(points).toHaveLength(1)
    expect(points[0].indexes).toEqual([ID])
    expect(points[0].blobs).toEqual(['0.1.4', 'mac', 'arm64', 'claude', '1', '0', 'XX'])
    const kept = [...(e.SITES as unknown as { data: Map<string, string> }).data.keys()]
    expect(kept.join(' ')).not.toContain('203.0.113.9')
  })

  it('counts an install once a day', async () => {
    const e = env()
    await post(e, beat())
    const again = await post(e, beat())
    expect(again.status).toBe(204)
    expect(points).toHaveLength(1)
  })

  it('refuses anything that is not a heartbeat', async () => {
    const e = env()
    for (const bad of [
      { ...beat(), id: 'not-a-uuid' },
      { ...beat(), os: 'beos' },
      { ...beat(), email: 'me@example.com' },
      'hello'
    ])
      expect((await post(e, bad)).status).toBe(400)
    expect(points).toHaveLength(0)
  })

  it('caps how many installs one network can add a day', async () => {
    const e = env()
    const hex = (n: number) => n.toString(16).padStart(12, '0')
    for (let i = 0; i < HEARTBEATS_PER_NETWORK + 5; i++)
      await recordHeartbeat(e, beat({ id: `3b1f2c4d-5e6f-4a7b-8c9d-${hex(i)}` }), {
        ip: '198.51.100.1',
        country: 'GH'
      })
    expect(points).toHaveLength(HEARTBEATS_PER_NETWORK)
  })
})

describe('admin stats', () => {
  it('is not found for anyone but Forge’s admins', async () => {
    const e = env()
    expect((await get(e, '/v1/admin/me', 'ghu_other')).status).toBe(404)
    expect((await get(e, '/v1/admin/stats', 'ghu_other')).status).toBe(404)
    expect((await get(e, '/v1/admin/stats')).status).toBe(401)
    expect(stripeCalls).toHaveLength(0)
    expect((await get(e, '/v1/admin/me', 'ghu_admin')).status).toBe(204)
  })

  it('gives admins totals only', async () => {
    const recent = new Date(Date.now() - 86_400_000).toISOString()
    const old = '2026-01-01T00:00:00.000Z'
    const e = env({
      'owner:5:shop': '1',
      'owner:5:blog': '1',
      'owner:9:cafe': '1',
      'site:shop': { name: 'shop', owner: 5, createdAt: recent, domains: ['www.shop.test'] },
      'site:blog': { name: 'blog', owner: 5, createdAt: old },
      'site:cafe': { name: 'cafe', owner: 9, createdAt: old },
      'domain:www.shop.test': { owner: 5, site: 'shop' },
      'domain-pending:www.cafe.test:9': { owner: 9 },
      // Owner 5 pays through cus_a, which has an active subscription.
      'customer:5': 'cus_a'
    })
    const res = await get(e, '/v1/admin/stats?days=7', 'ghu_admin')
    expect(res.status).toBe(200)
    const body = (await res.json()) as {
      usage: {
        active: { range: number; today: number; week: number }
        aiReadyPercent: number
        newInstalls: { count: number }[]
      }
      publishers: number
      hosting: unknown
      money: { proCustomers: number; mrr: number; revenueThisMonth: number }
      downloads: { github: { total: number } }
    }
    expect(body.usage.active).toMatchObject({ today: 4, week: 4 })
    expect(body.usage.aiReadyPercent).toBe(75)
    expect(body.usage.newInstalls).toHaveLength(1)
    expect(body.publishers).toBe(2)
    expect(body.money).toEqual({
      proCustomers: 2,
      mrr: 1800,
      revenueThisMonth: 1200,
      revenueInRange: 1200,
      currency: 'usd'
    })
    expect(body.hosting).toEqual({
      sites: 3,
      newSites: 1,
      publishers: 2,
      pro: 1,
      free: 1,
      domains: 1
    })
    expect(body.downloads.github.total).toBe(12)
    expect(JSON.stringify(body)).not.toMatch(/cus_|sub_|in_1|@/)
  })
})

describe('helpers', () => {
  it('works out new installs, percentages and admins', () => {
    const now = new Date('2026-12-10T12:00:00Z')
    expect(
      newInstallsByDay(
        [
          { key: 'a', count: '2026-12-09 10:00:00' },
          { key: 'b', count: '2026-12-09 11:00:00' },
          { key: 'c', count: '2026-11-01 00:00:00' }
        ],
        7,
        now
      )
    ).toEqual([{ key: '2026-12-09', count: 2 }])
    expect(percentYes([])).toBeNull()
    expect(
      percentYes([
        { key: '1', count: 1 },
        { key: '0', count: 3 }
      ])
    ).toBe(25)
    expect(isAdmin({ ADMIN_GITHUB_IDS: '1, 37264779' }, 37264779)).toBe(true)
    expect(isAdmin({}, 37264779)).toBe(false)
  })
})

describe('admin usage queries', () => {
  it('leave out copies run from source and follow the selected range', () => {
    const q = usageQueries(7)
    for (const sql of Object.values(q)) expect(sql).toContain("blob1 NOT LIKE '%-dev%'")
    expect(q.versions).toContain("INTERVAL '7' DAY")
    expect(q.os).toContain("INTERVAL '7' DAY")
  })
})
