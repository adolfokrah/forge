import { describe, expect, it } from 'vitest'
import { costOf, monthRange } from './usage'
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
