import { describe, expect, it } from 'vitest'
import { domainUnits, groupDomains, pairedWith } from './domain-pairs'

const domains = [
  { hostname: 'bakery.com', unit: 'bakery.com' },
  { hostname: 'www.bakery.com', unit: 'bakery.com' },
  { hostname: 'shop.cafe.com', unit: 'shop.cafe.com' }
]

describe('a bare domain and its www', () => {
  it('count once, and each knows its partner', () => {
    expect(domainUnits(domains)).toBe(2)
    expect(pairedWith(domains, domains[0])).toBe('www.bakery.com')
    expect(pairedWith(domains, domains[2])).toBeNull()
    // An older server sends no unit: each counts on its own.
    expect(domainUnits([{ hostname: 'a.com' }, { hostname: 'www.a.com' }])).toBe(2)
  })
})

describe('groupDomains', () => {
  it('puts a bare domain and its www in one group, in the order listed', () => {
    const list = [
      { hostname: 'forgeai.run', unit: 'forgeai.run' },
      { hostname: 'shop.bakery.com', unit: 'shop.bakery.com' },
      { hostname: 'www.forgeai.run', unit: 'forgeai.run' }
    ]
    expect(groupDomains(list).map((g) => g.map((d) => d.hostname))).toEqual([
      ['forgeai.run', 'www.forgeai.run'],
      ['shop.bakery.com']
    ])
  })
})
