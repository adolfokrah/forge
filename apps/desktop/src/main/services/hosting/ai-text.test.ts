import { describe, expect, it } from 'vitest'
import type { HostingStatus, SiteDomain } from '@shared/models'
import { domainText, statusText } from './ai-text'

const status = (site: HostingStatus['site'], hasChanges = false): HostingStatus => ({
  site,
  suggested: 'my-bakery',
  githubConnected: true,
  hasChanges
})

describe('what the AI reads about hosting', () => {
  it('says whether the site is live, where, and if it needs an update', () => {
    expect(statusText(status(null), null)).toContain('my-bakery.forge-app.site')
    const live = status(
      { name: 'b', url: 'https://b.forge-app.site', publishedAt: '2026-12-18' },
      true
    )
    const text = statusText(live, {
      ready: true,
      plan: 'pro',
      max: 5,
      domains: [
        {
          hostname: 'www.b.com',
          state: 'live',
          message: '',
          apex: false,
          record: { type: 'CNAME', name: 'www', value: 'b.forge-app.site' }
        }
      ]
    })
    expect(text).toContain('https://b.forge-app.site')
    expect(text).toContain('call site_publish to update it')
    expect(text).toContain('www.b.com (live)')
  })

  it('lists the DNS records still to add', () => {
    const d: SiteDomain = {
      hostname: 'www.b.com',
      state: 'verify',
      message: 'Waiting for the proof record.',
      apex: false,
      record: { type: 'CNAME', name: 'www', value: 'b.forge-app.site' },
      records: [
        { type: 'TXT', name: '_cf-custom-hostname.www', value: 'abc' },
        { type: 'CNAME', name: 'www', value: 'b.forge-app.site' }
      ]
    }
    const text = domainText(d)
    expect(text).toContain('TXT record: name `_cf-custom-hostname.www`, value `abc`')
    expect(text).toContain('CNAME record: name `www`, value `b.forge-app.site`')
    expect(domainText({ ...d, state: 'live' })).toContain('is live')
  })
})
