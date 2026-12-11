import { describe, expect, it } from 'vitest'
import { navigateTarget } from './navigate-rules'

const SITE = 'http://localhost:5173/menu'

describe('where browser_navigate goes', () => {
  it('opens the site’s pages in the site’s own tab, from any tab', () => {
    expect(navigateTarget(SITE, '/checkout', true)).toEqual({
      open: 'site',
      href: 'http://localhost:5173/checkout'
    })
    expect(navigateTarget('https://stripe.com/', 'http://localhost:5173/', false)).toEqual({
      open: 'site',
      href: 'http://localhost:5173/'
    })
  })

  it('opens another website from the site’s tab in a new tab', () => {
    expect(navigateTarget(SITE, 'https://stripe.com/docs', true)).toEqual({
      open: 'new-tab',
      href: 'https://stripe.com/docs'
    })
  })

  it('goes there in place on another tab', () => {
    expect(navigateTarget('https://stripe.com/', '/pricing', false)).toEqual({
      open: 'here',
      href: 'https://stripe.com/pricing'
    })
  })

  it('refuses files, schemes and plain-http websites', () => {
    expect(navigateTarget(SITE, 'file:///etc/passwd', true)).toHaveProperty('refuse')
    expect(navigateTarget(SITE, 'javascript:alert(1)', true)).toHaveProperty('refuse')
    expect(navigateTarget(SITE, 'http://example.com/', true)).toHaveProperty('refuse')
  })
})
