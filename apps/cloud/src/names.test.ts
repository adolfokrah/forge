import { describe, expect, it } from 'vitest'
import { checkName, siteUrl } from './names'

describe('site names', () => {
  it('accepts simple lowercase names', () => {
    expect(checkName('my-bakery')).toBeNull()
    expect(siteUrl('my-bakery', { SUBDOMAIN: 'forge-live' })).toBe(
      'https://my-bakery.forge-live.workers.dev'
    )
    expect(siteUrl('my-bakery', { SUBDOMAIN: 'forge-live', SITES_DOMAIN: 'forge-app.site' })).toBe(
      'https://my-bakery.forge-app.site'
    )
  })
  it('refuses bad, short, long and reserved names', () => {
    expect(checkName('ab')).toMatch(/at least 3/)
    expect(checkName('a'.repeat(41))).toMatch(/at most 40/)
    expect(checkName('My Bakery')).toMatch(/lowercase/)
    expect(checkName('bad--name')).toMatch(/single dashes/)
    expect(checkName('-start')).toMatch(/lowercase/)
    expect(checkName('forge-cloud')).toMatch(/reserved/)
    expect(checkName('sites')).toMatch(/reserved/)
  })
})

describe('reserved names', () => {
  it("keeps Forge's own Workers out of reach (a site would replace them)", () => {
    expect(checkName('forge-site')).toMatch(/reserved/)
    expect(checkName('forge-main-website')).toMatch(/reserved/)
    expect(checkName('forge-cloud')).toMatch(/reserved/)
  })
})
