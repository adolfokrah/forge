import { describe, expect, it } from 'vitest'
import { domainUnit, domainUnits } from './domain-pairs'

describe('a bare domain and its www', () => {
  it('count once', () => {
    expect(domainUnit('www.bakery.com')).toBe('bakery.com')
    expect(domainUnit('shop.bakery.com')).toBe('shop.bakery.com')
    expect(domainUnits(['bakery.com', 'www.bakery.com', 'shop.bakery.com'])).toBe(2)
  })
})
