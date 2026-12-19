import { describe, expect, it } from 'vitest'
import { countedIn, domainUnits, pairRedirects, partnerHost } from './domains'
import { staticModule } from './visits'

describe('a bare domain and its www', () => {
  it('pairs a root with its www, by the public list of endings', () => {
    expect(partnerHost('bakery.com')).toBe('www.bakery.com')
    expect(partnerHost('www.bakery.com')).toBe('bakery.com')
    expect(partnerHost('bakery.co.uk')).toBe('www.bakery.co.uk')
    expect(partnerHost('www.bakery.id.au')).toBe('bakery.id.au')
    expect(partnerHost('bakery.ne.jp')).toBe('www.bakery.ne.jp')
    expect(partnerHost('shop.bakery.com')).toBeNull()
  })

  it('counts a pair once', () => {
    expect(domainUnits(['bakery.com', 'www.bakery.com', 'shop.bakery.com'])).toBe(2)
    expect(countedIn(['www.bakery.com'], 'bakery.com')).toBe(true)
    expect(countedIn(['bakery.com'], 'shop.bakery.com')).toBe(false)
  })

  it('forwards only within a pair, to the typed half once it is live', () => {
    const hosts = ['www.bakery.com', 'bakery.com', 'shop.cafe.com']
    expect(pairRedirects(hosts, new Set(['www.bakery.com', 'bakery.com']))).toEqual({
      'bakery.com': 'www.bakery.com'
    })
    // The typed half isn't live yet: its partner serves the site meanwhile.
    expect(pairRedirects(hosts, new Set(['bakery.com']))).toEqual({})
  })

  it('keeps a form post or webhook whole when it forwards', () => {
    const code = staticModule('shop', 'tag', ['forge-app.site'], { 'bakery.com': 'www.bakery.com' })
    expect(code).toContain('const PAIRS = {"bakery.com":"www.bakery.com"}')
    expect(code).toContain('keep ? 308 : 301')
  })
})
