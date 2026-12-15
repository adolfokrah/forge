import { describe, expect, it } from 'vitest'
import { liveLine, publishStatus, siteHost } from './publish-menu'

const site = { name: 'bakery', url: 'https://bakery.forge-app.site', publishedAt: '' }

describe('publish menu', () => {
  it('shows the host without the scheme', () => {
    expect(siteHost(site)).toBe('bakery.forge-app.site')
  })
  it('says when the site went live', () => {
    expect(liveLine({ ...site, publishedAt: new Date().toISOString() })).toBe(
      'Live · published just now'
    )
    const hours = new Date(Date.now() - 3 * 3600_000).toISOString()
    expect(liveLine({ ...site, publishedAt: hours })).toBe('Live · published 3h ago')
    const day = new Date(Date.now() - 30 * 3600_000).toISOString()
    expect(liveLine({ ...site, publishedAt: day })).toBe('Live · published yesterday')
    expect(liveLine({ ...site, publishedAt: '2026-01-02T10:00:00Z' })).toMatch(
      /^Live · published on /
    )
  })
  it('says whether the site has the latest changes', () => {
    const base = { site, suggested: 'bakery', githubConnected: true }
    expect(publishStatus({ ...base, hasChanges: true }).title).toBe(
      'Changes since the last publish'
    )
    expect(publishStatus({ ...base, hasChanges: false }).title).toBe('Your site is up to date')
  })
})
