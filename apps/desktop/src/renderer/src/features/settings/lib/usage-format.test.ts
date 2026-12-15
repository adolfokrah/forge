import { describe, expect, it } from 'vitest'
import { ITEMS, money, num, perMillion, perMillionShort, short } from './usage-format'

describe('usage text', () => {
  it('writes dollars and numbers', () => {
    expect(money(250)).toContain('2.50')
    expect(num(2400.4)).toBe(new Intl.NumberFormat().format(2400))
    expect(short(2_400_000)).toBe(
      new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(
        2_400_000
      )
    )
    expect(perMillion(50)).toMatch(/per extra million$/)
    expect(perMillionShort(30)).toMatch(/0\.30 \/ million$/)
  })
  it('bills requests, then server time', () => {
    expect(ITEMS.map((it) => it.key)).toEqual(['requests', 'cpuMs'])
  })
})
