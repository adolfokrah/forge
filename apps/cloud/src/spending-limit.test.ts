import { afterEach, describe, expect, it, vi } from 'vitest'
import { fakeKV } from './fake-kv'
import { billLimit, capReached, keepOwed } from './usage'
import { billMonth, dailyUsageJob } from './usage/job'
import { billingRoute, invoicePending, notePro } from './usage/pro-months'
import { saveSpendingCap } from './usage/spending-cap'
import type { UsageEnv } from './usage'

// On Pro: 2 million requests included, then $1.00 per extra million.
const inside = { requests: 1_000_000, cpuMs: 0 }
const fiveDollars = { requests: 7_000_000, cpuMs: 0 }

afterEach(() => vi.unstubAllGlobals())

describe('reaching the spending limit', () => {
  it('takes extra usage: a $0 limit pauses nothing while the allowance lasts', () => {
    expect(capReached(inside, 0)).toBe(false)
    expect(capReached({ requests: 2_000_000, cpuMs: 10_000_000 }, 0)).toBe(false)
  })
  it('is reached at $0 by the first request over the allowance', () => {
    expect(capReached({ requests: 2_000_001, cpuMs: 0 }, 0)).toBe(true)
  })
  it('is reached when the extra gets to the limit, never without one', () => {
    expect(capReached(fiveDollars, 500)).toBe(true)
    expect(capReached(fiveDollars, 501)).toBe(false)
    expect(capReached(fiveDollars, null)).toBe(false)
  })
})

describe('what a month is billed at most', () => {
  it('has no limit until one is set', async () => {
    expect(await billLimit({ SITES: fakeKV() }, 1, '2026-11')).toBeNull()
  })
  it('is never less than what was owed when the limit was set', async () => {
    const env = { SITES: fakeKV() }
    await keepOwed(env, 1, '2026-11', fiveDollars)
    await saveSpendingCap(env, 1, 0)
    expect(await billLimit(env, 1, '2026-11')).toBe(500)
    // Another month starts from the limit alone.
    expect(await billLimit(env, 1, '2026-12')).toBe(0)
  })
  it('owes no more than the limit that applied until now', async () => {
    const env = { SITES: fakeKV() }
    await saveSpendingCap(env, 1, 300)
    await keepOwed(env, 1, '2026-11', fiveDollars)
    await saveSpendingCap(env, 1, 0)
    expect(await billLimit(env, 1, '2026-11')).toBe(300)
  })
  it('follows a limit that is raised, and never drops what was owed', async () => {
    const env = { SITES: fakeKV() }
    await keepOwed(env, 1, '2026-11', fiveDollars)
    await saveSpendingCap(env, 1, 0)
    await keepOwed(env, 1, '2026-11', inside)
    await saveSpendingCap(env, 1, 2000)
    expect(await billLimit(env, 1, '2026-11')).toBe(2000)
    await saveSpendingCap(env, 1, 100)
    expect(await billLimit(env, 1, '2026-11')).toBe(500)
  })
})

describe('the bill on the 1st', () => {
  const stripeCalls: { path: string; body: URLSearchParams }[] = []
  const stripe = (subscriptions: unknown[] = []): void => {
    stripeCalls.length = 0
    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input))
      if (url.host !== 'api.stripe.com') throw new Error(`unexpected fetch ${url}`)
      stripeCalls.push({
        path: url.pathname,
        body: new URLSearchParams(String(init?.body ?? ''))
      })
      return Response.json(url.pathname.endsWith('/subscriptions') ? { data: subscriptions } : {})
    })
  }
  const env = (): UsageEnv =>
    ({ SITES: fakeKV({ 'customer:1': 'cus_1' }), STRIPE_SECRET_KEY: 'sk' }) as unknown as UsageEnv
  const billed = (): number =>
    stripeCalls
      .filter((c) => c.path === '/v1/invoiceitems')
      .reduce((n, c) => n + Number(c.body.get('amount')), 0)

  it('still asks for the extra used before a $0 limit was set', async () => {
    stripe()
    const e = env()
    await keepOwed(e, 1, '2026-11', fiveDollars)
    await saveSpendingCap(e, 1, 0)
    expect(await billMonth(e, 1, '2026-11', fiveDollars)).toBe(true)
    expect(billed()).toBe(500)
  })
  it('asks for nothing above a limit that was there all along', async () => {
    stripe()
    const e = env()
    await saveSpendingCap(e, 1, 200)
    expect(await billMonth(e, 1, '2026-11', fiveDollars)).toBe(true)
    expect(billed()).toBe(200)
    // Once.
    expect(await billMonth(e, 1, '2026-11', fiveDollars)).toBe(false)
    expect(billed()).toBe(200)
  })

  const active = {
    status: 'active',
    cancel_at_period_end: false,
    items: { data: [{ price: { lookup_key: 'forge_pro_monthly' } }] }
  }
  it('goes on the next Pro invoice for someone on Pro today', async () => {
    stripe([active])
    expect(await billingRoute(env(), 1, '2026-11')).toBe('subscription')
  })
  it('needs its own invoice when Pro ended before the 1st', async () => {
    stripe()
    const e = env()
    await notePro(e, 1, '2026-11')
    expect(await billingRoute(e, 1, '2026-11')).toBe('invoice')
    await invoicePending(e, 1, '2026-11')
    const invoice = stripeCalls.find((c) => c.path === '/v1/invoices')
    expect(invoice?.body.get('customer')).toBe('cus_1')
    expect(invoice?.body.get('pending_invoice_items_behavior')).toBe('include')
  })
  it('is never sent to someone who was on Free all month', async () => {
    stripe()
    expect(await billingRoute(env(), 1, '2026-11')).toBeNull()
  })
})

describe('the daily job on the 1st', () => {
  const active = {
    status: 'active',
    cancel_at_period_end: false,
    items: { data: [{ price: { lookup_key: 'forge_pro_monthly' } }] }
  }
  let stripePosts: { path: string; body: URLSearchParams }[] = []
  /** Stripe with these subscriptions, and Cloudflare saying the site served 7 million requests. */
  const world = (subscriptions: unknown[]): void => {
    stripePosts = []
    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input))
      if (url.host === 'api.stripe.com') {
        if (init?.method === 'POST')
          stripePosts.push({ path: url.pathname, body: new URLSearchParams(String(init.body)) })
        return Response.json(
          url.pathname.endsWith('/subscriptions') ? { data: subscriptions } : { email: null }
        )
      }
      if (url.pathname.endsWith('/graphql'))
        return Response.json({
          data: {
            viewer: {
              accounts: [
                {
                  workersInvocationsAdaptive: [
                    {
                      dimensions: { scriptName: 'shop', date: '2026-11-10' },
                      sum: { requests: 7_000_000, errors: 0, cpuTimeUs: 0 }
                    }
                  ]
                }
              ]
            }
          }
        })
      // Pausing a site: its deployments, a new version, a new deployment.
      return Response.json({ success: true, result: { deployments: [], id: 'v1' } })
    })
  }
  const shop = {
    name: 'shop',
    owner: 1,
    ownerLogin: 'owner',
    projectId: null,
    serverBytes: 500,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z'
  }
  const env = (seed: Record<string, unknown> = {}): UsageEnv =>
    ({
      SITES: fakeKV({ 'customer:1': 'cus_1', 'site:shop': shop, 'owner:1:shop': '1', ...seed }),
      STRIPE_SECRET_KEY: 'sk',
      ACCOUNT_ID: 'acc',
      CF_API_TOKEN: 't'
    }) as unknown as UsageEnv
  const first = new Date('2026-12-01T00:30:00Z')
  const lines = (): number =>
    stripePosts
      .filter((c) => c.path === '/v1/invoiceitems')
      .reduce((n, c) => n + Number(c.body.get('amount')), 0)
  const invoices = (): number => stripePosts.filter((c) => c.path === '/v1/invoices').length

  it('puts a Pro customer’s extra on their next invoice, and notes the month they are on Pro', async () => {
    world([active])
    const e = env()
    await dailyUsageJob(e, first)
    expect(lines()).toBe(500)
    expect(invoices()).toBe(0)
    expect(await e.SITES.get('pro-month:1:2026-12')).toBe('1')
  })
  it('asks for an invoice when Pro ended before the 1st', async () => {
    world([])
    const e = env({ 'pro-month:1:2026-11': '1' })
    await dailyUsageJob(e, first)
    expect(lines()).toBe(500)
    expect(invoices()).toBe(1)
    // Once: the next day's run adds nothing.
    await dailyUsageJob(e, new Date('2026-12-02T00:30:00Z'))
    expect(lines()).toBe(500)
    expect(invoices()).toBe(1)
  })
  it('never charges someone who was on Free all month', async () => {
    world([])
    await dailyUsageJob(env(), first)
    expect(stripePosts).toEqual([])
  })
  it('bills what was owed when the limit was set to $0 just before the job', async () => {
    world([active])
    const e = env()
    const { setSpendingCap } = await import('./usage')
    await setSpendingCap(e, 1, 0, new Date('2026-12-01T00:10:00Z'))
    await dailyUsageJob(e, first)
    expect(lines()).toBe(500)
  })
})
