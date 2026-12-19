import { describe, expect, it } from 'vitest'
import { domainUnits, pairedWith } from './domain-pairs'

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
