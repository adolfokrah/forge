import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  costOf,
  dropScriptUse,
  endScriptUse,
  estimateMonth,
  measure,
  measuredSites,
  monthRange,
  openScriptUse,
  pausedOwner,
  recordScriptUse,
  resumeSites,
  runningSince
} from './usage'
import { isBillable, type SiteRecord } from './sites'
import { fakeKV } from './fake-kv'
import { checkHostname, isApex } from './domains'

describe('costOf', () => {
  it('charges nothing inside the allowance', () => {
    expect(costOf('pro', { requests: 1_500_000, cpuMs: 9_000_000 }).cents).toBe(0)
  })
  it('bills Pro only for what goes over', () => {
    const bill = costOf('pro', { requests: 2_400_000, cpuMs: 30_000_000 })
    expect(bill.requests.extra).toBe(400_000)
    expect(bill.requests.cents).toBe(40) // 0.4M × $1.00
    expect(bill.cpuMs.cents).toBe(100) // 20M ms × $0.05
    expect(bill.cents).toBe(140)
  })
  it('never bills Free', () => {
    const bill = costOf('free', { requests: 5_000_000, cpuMs: 50_000_000 })
    expect(bill.requests.extra).toBe(4_900_000)
    expect(bill.cents).toBe(0)
  })
})

describe('monthRange', () => {
  it('covers the UTC calendar month, including December', () => {
    const r = monthRange('2026-12')
    expect(r.start.toISOString()).toBe('2026-12-01T00:00:00.000Z')
    expect(r.end.toISOString()).toBe('2027-01-01T00:00:00.000Z')
  })
})

describe('checkHostname', () => {
  const env = { SAAS_TARGET: 'sites.forgehost.app' } as Parameters<typeof checkHostname>[1]
  it('tidies what people paste', () => {
    expect(checkHostname(' https://WWW.Bakery.com/shop ', env)).toEqual({ host: 'www.bakery.com' })
  })
  it('refuses our own domains and nonsense', () => {
    expect(checkHostname('x.forge-live.workers.dev', env)).toHaveProperty('problem')
    expect(checkHostname('a.forgehost.app', env)).toHaveProperty('problem')
    expect(checkHostname('not a domain', env)).toHaveProperty('problem')
  })
  it('spots root domains', () => {
    expect(isApex('bakery.com')).toBe(true)
    expect(isApex('bakery.co.uk')).toBe(true)
    expect(isApex('www.bakery.com')).toBe(false)
  })
})

describe('usage of deleted sites', () => {
  const site = (name: string, owner: number, serverBytes: number): SiteRecord => ({
    name,
    owner,
    ownerLogin: '',
    projectId: null,
    serverBytes,
    createdAt: '',
    updatedAt: ''
  })
  it('still counts scripts the owner ran this month and deleted since', async () => {
    const env = { SITES: fakeKV() }
    const now = new Date('2026-12-20T00:00:00Z')
    await recordScriptUse(env, 2, 'big', now)
    await recordScriptUse(env, 2, 'small', now)
    const measured = await measuredSites(env, 2, [site('small', 2, 500)], '2026-12')
    expect(measured.map((s) => s.name).sort()).toEqual(['big', 'small'])
    expect(measured.every(isBillable)).toBe(true)
  })
  it('counts a site that ran server code this month even if it is static now', async () => {
    const env = { SITES: fakeKV() }
    await recordScriptUse(env, 1, 'shop', new Date('2026-12-05T00:00:00Z'))
    const [s] = await measuredSites(env, 1, [site('shop', 1, 0)], '2026-12')
    expect(isBillable(s)).toBe(true)
  })
  it('keeps a deleted script for the owner who ran it, even after someone else takes the name', async () => {
    const env = { SITES: fakeKV({ 'site:big': site('big', 9, 500) }) }
    await recordScriptUse(env, 2, 'big', new Date('2026-12-03T00:00:00Z'))
    await endScriptUse(env, 2, 'big', new Date('2026-12-10T00:00:00Z'))
    const [s] = await measuredSites(env, 2, [], '2026-12')
    expect(s.name).toBe('big')
    expect(s.windows).toEqual([
      { from: new Date('2026-12-03T00:00:00Z'), to: new Date('2026-12-10T00:00:00Z') }
    ])
  })
  it('reads records written before windows existed as the whole month', async () => {
    const env = { SITES: fakeKV({ 'used:2:2026-12:big': '1' }) }
    const [s] = await measuredSites(env, 2, [], '2026-12')
    expect(s.windows).toEqual([{ from: monthRange('2026-12').start, to: null }])
  })
  it('counts a site still running from last month from the 1st when it is published again', async () => {
    const env = { SITES: fakeKV() }
    await recordScriptUse(env, 2, 'big', new Date('2026-11-10T00:00:00Z'))
    await recordScriptUse(
      env,
      2,
      'big',
      new Date('2026-12-20T00:00:00Z'),
      '2026-11-10T00:00:00.000Z'
    )
    const [s] = await measuredSites(env, 2, [site('big', 2, 500)], '2026-12')
    expect(s.windows).toEqual([{ from: monthRange('2026-12').start, to: null }])
  })
  it('counts a site from last month from the 1st when it is deleted mid-month', async () => {
    const env = { SITES: fakeKV() }
    await endScriptUse(env, 2, 'big', new Date('2026-12-20T00:00:00Z'), '2026-11-10T00:00:00.000Z')
    const [s] = await measuredSites(env, 2, [], '2026-12')
    expect(s.windows).toEqual([
      { from: monthRange('2026-12').start, to: new Date('2026-12-20T00:00:00Z') }
    ])
    // Gone before it ran this month (no running date): nothing to count.
    await endScriptUse(env, 2, 'small', new Date('2026-12-20T00:00:00Z'))
    expect(await env.SITES.get('used:2:2026-12:small')).toBeNull()
  })
  it('counts a site that went live this month from then, and new server code from now', async () => {
    const env = { SITES: fakeKV() }
    await recordScriptUse(
      env,
      2,
      'big',
      new Date('2026-12-20T00:00:00Z'),
      '2026-12-05T00:00:00.000Z'
    )
    await recordScriptUse(env, 2, 'new', new Date('2026-12-20T00:00:00Z'))
    const measured = await measuredSites(env, 2, [], '2026-12')
    expect(measured.find((m) => m.name === 'big')?.windows?.[0]?.from).toEqual(
      new Date('2026-12-05T00:00:00Z')
    )
    expect(measured.find((m) => m.name === 'new')?.windows?.[0]?.from).toEqual(
      new Date('2026-12-20T00:00:00Z')
    )
  })
  it('drops only the window a failed upload opened', async () => {
    const env = { SITES: fakeKV() }
    const at = new Date('2026-12-20T00:00:00Z')
    await recordScriptUse(env, 2, 'big', at)
    await dropScriptUse(env, 2, 'big', '2026-12-01T00:00:00.000Z', at) // not the open one
    expect(await openScriptUse(env, 2, 'big', at)).toBe(at.toISOString())
    await dropScriptUse(env, 2, 'big', at.toISOString(), at)
    expect(await env.SITES.get('used:2:2026-12:big')).toBeNull()
  })
  it('keeps each month separate', async () => {
    const env = { SITES: fakeKV() }
    await recordScriptUse(env, 2, 'big', new Date('2026-11-30T00:00:00Z'))
    expect(await measuredSites(env, 2, [], '2026-12')).toEqual([])
    expect((await measuredSites(env, 2, [], '2026-11')).map((s) => s.name)).toEqual(['big'])
  })
})

describe('owner pause', () => {
  it('is lifted for a free-plan pause once the owner is on Pro', async () => {
    const env = { SITES: fakeKV({ 'over:3:2026-12': 'free' }) } as unknown as Parameters<
      typeof resumeSites
    >[0]
    await resumeSites(env, 3, 'free', new Date('2026-12-20T00:00:00Z'))
    expect(await pausedOwner(env, 3, '2026-12')).toBe('free')
    await resumeSites(env, 3, 'pro', new Date('2026-12-20T00:00:00Z'))
    expect(await pausedOwner(env, 3, '2026-12')).toBeNull()
  })
})

describe('estimateMonth', () => {
  const { start, end } = monthRange('2026-12')
  const site = (createdAt: string, serverBytes = 500): SiteRecord => ({
    name: 's',
    owner: 1,
    ownerLogin: '',
    projectId: null,
    serverBytes,
    createdAt,
    updatedAt: createdAt
  })
  const now = new Date('2026-12-09T18:00:00Z')

  it('counts from when a site published this month went live', () => {
    const since = runningSince([site('2026-12-09T09:00:00Z')], new Map(), start)
    expect(since.toISOString()).toBe('2026-12-09T09:00:00.000Z')
    // 203 requests in 9 hours is about 541 a day, over the 22.6 days from launch to the 1st.
    expect(Math.round(estimateMonth({ requests: 203, cpuMs: 0 }, since, now, end).requests)).toBe(
      12_248
    )
  })
  it('counts from the 1st for sites older than the month, and ignores plain-page sites', () => {
    expect(
      runningSince(
        [site('2026-11-02T00:00:00Z'), site('2026-12-08T00:00:00Z', 0)],
        new Map(),
        start
      )
    ).toEqual(start)
  })
  it('uses the first day with usage when a deleted site ran earlier', () => {
    const daily = new Map([['2026-12-03', { requests: 5, cpuMs: 1, errors: 0 }]])
    expect(runningSince([site('2026-12-09T09:00:00Z')], daily, start).toISOString()).toBe(
      '2026-12-03T00:00:00.000Z'
    )
  })
})

describe('a name that changes hands in the month', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })
  const site = (name: string, owner: number, serverBytes: number, createdAt = ''): SiteRecord => ({
    name,
    owner,
    ownerLogin: '',
    projectId: null,
    serverBytes,
    createdAt,
    updatedAt: createdAt
  })
  // Cloudflare's analytics, by script and day: A's heavy use on the 5th, B's light use on the 21st.
  const rows = [
    { at: '2026-12-05T12:00:00Z', date: '2026-12-05', requests: 5_000_000 },
    { at: '2026-12-21T12:00:00Z', date: '2026-12-21', requests: 1_000 }
  ]
  const stubAnalytics = (): void => {
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      const { variables } = JSON.parse(String(init.body)) as {
        variables: { scripts: string[]; since: string; until: string }
      }
      const inRange = rows.filter(
        (r) => r.at >= variables.since && r.at < variables.until && variables.scripts.includes('x')
      )
      return new Response(
        JSON.stringify({
          data: {
            viewer: {
              accounts: [
                {
                  workersInvocationsAdaptive: inRange.map((r) => ({
                    dimensions: { scriptName: 'x', date: r.date },
                    sum: { requests: r.requests, errors: 0, cpuTimeUs: 0 }
                  }))
                }
              ]
            }
          }
        })
      )
    })
  }
  const cfEnv = { CF_API_TOKEN: 't', ACCOUNT_ID: 'a' } as never

  it('bills the owner who ran it for their time, and the new holder only for theirs', async () => {
    stubAnalytics()
    const env = { SITES: fakeKV({ 'site:x': site('x', 2, 500, '2026-12-20T00:00:00Z') }) }
    await recordScriptUse(env, 1, 'x', new Date('2026-12-03T00:00:00Z'))
    await endScriptUse(env, 1, 'x', new Date('2026-12-10T00:00:00Z'))
    await recordScriptUse(env, 2, 'x', new Date('2026-12-20T00:00:00Z'))
    const { start, end } = monthRange('2026-12')
    const a = await measure(cfEnv, await measuredSites(env, 1, [], '2026-12'), start, end)
    const b = await measure(
      cfEnv,
      await measuredSites(env, 2, [site('x', 2, 500, '2026-12-20T00:00:00Z')], '2026-12'),
      start,
      end
    )
    expect(a.bySite.get('x')?.requests).toBe(5_000_000)
    expect(b.bySite.get('x')?.requests).toBe(1_000)
  })
  it('still counts the whole month when the name never changed hands', async () => {
    stubAnalytics()
    const env = { SITES: fakeKV({ 'used:1:2026-12:x': '1' }) }
    const { start, end } = monthRange('2026-12')
    const a = await measure(
      cfEnv,
      await measuredSites(env, 1, [site('x', 1, 500, '2026-11-01T00:00:00Z')], '2026-12'),
      start,
      end
    )
    expect(a.bySite.get('x')?.requests).toBe(5_001_000)
  })
})
