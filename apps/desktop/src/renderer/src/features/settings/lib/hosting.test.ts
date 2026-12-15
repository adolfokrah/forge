import { describe, expect, it } from 'vitest'
import { DOMAIN_LOOK, siteHost } from './hosting'

describe('hosting list', () => {
  it('shows a site’s address without https', () => {
    expect(siteHost('https://shop.forge-app.site/')).toBe('shop.forge-app.site')
  })
  it('asks for records while a domain waits for them', () => {
    expect(DOMAIN_LOOK.verify.action).toBe('Records')
    expect(DOMAIN_LOOK.live.tone).toBe('ok')
  })
})
