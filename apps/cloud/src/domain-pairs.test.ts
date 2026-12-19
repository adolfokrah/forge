import { describe, expect, it } from 'vitest'
import { countedIn, domainUnits, partnerHost } from './domains'
import { staticModule } from './visits'

describe('a bare domain and its www', () => {
  it('pairs bakery.com with www.bakery.com, and nothing else', () => {
    expect(partnerHost('bakery.com')).toBe('www.bakery.com')
    expect(partnerHost('www.bakery.com')).toBe('bakery.com')
    expect(partnerHost('bakery.co.uk')).toBe('www.bakery.co.uk')
    expect(partnerHost('shop.bakery.com')).toBeNull()
  })

  it('counts a pair once', () => {
    expect(domainUnits(['bakery.com', 'www.bakery.com', 'shop.bakery.com'])).toBe(2)
    expect(countedIn(['www.bakery.com'], 'bakery.com')).toBe(true)
    expect(countedIn(['bakery.com'], 'shop.bakery.com')).toBe(false)
  })

  it('forwards the site’s other own domains to its home', () => {
    const code = staticModule('shop', 'tag', ['forge-app.site'], ['www.bakery.com', 'bakery.com'])
    expect(code).toContain('const DOMAINS = ["www.bakery.com","bakery.com"]')
    expect(code).toContain('DOMAINS.includes(url.host)')
  })
})
