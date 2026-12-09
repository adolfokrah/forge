import { describe, expect, it } from 'vitest'
import { costOf, estimateMonth, measuredSites, monthRange, pausedOwner, recordScriptUse, resumeSites, runningSince } from './usage'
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
    name, owner, ownerLogin: '', projectId: null, serverBytes, createdAt: '', updatedAt: ''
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
  it("leaves out a name someone else has taken since", async () => {
    const env = { SITES: fakeKV({ 'site:big': site('big', 9, 500) }) }
    await recordScriptUse(env, 2, 'big', new Date('2026-12-20T00:00:00Z'))
    expect(await measuredSites(env, 2, [], '2026-12')).toEqual([])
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
    const env = { SITES: fakeKV({ 'over:3:2026-12': 'free' }) } as unknown as Parameters<typeof resumeSites>[0]
    await resumeSites(env, 3, 'free', new Date('2026-12-20T00:00:00Z'))
    expect(await pausedOwner(env, 3, '2026-12')).toBe('free')
    await resumeSites(env, 3, 'pro', new Date('2026-12-20T00:00:00Z'))
    expect(await pausedOwner(env, 3, '2026-12')).toBeNull()
  })
})

describe('estimateMonth', () => {
  const { start, end } = monthRange('2026-12')
  const site = (createdAt: string, serverBytes = 500): SiteRecord => ({ name: 's', owner: 1, ownerLogin: '', projectId: null, serverBytes, createdAt, updatedAt: createdAt })
  const now = new Date('2026-12-09T18:00:00Z')

  it('counts from when a site published this month went live', () => {
    const since = runningSince([site('2026-12-09T09:00:00Z')], new Map(), start)
    expect(since.toISOString()).toBe('2026-12-09T09:00:00.000Z')
    // 203 requests in 9 hours is about 541 a day, over the 22.6 days from launch to the 1st.
    expect(Math.round(estimateMonth({ requests: 203, cpuMs: 0 }, since, now, end).requests)).toBe(12_248)
  })
  it('counts from the 1st for sites older than the month, and ignores plain-page sites', () => {
    expect(runningSince([site('2026-11-02T00:00:00Z'), site('2026-12-08T00:00:00Z', 0)], new Map(), start)).toEqual(start)
  })
  it('uses the first day with usage when a deleted site ran earlier', () => {
    const daily = new Map([['2026-12-03', { requests: 5, cpuMs: 1, errors: 0 }]])
    expect(runningSince([site('2026-12-09T09:00:00Z')], daily, start).toISOString()).toBe('2026-12-03T00:00:00.000Z')
  })
})
