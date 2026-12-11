import { describe, expect, it } from 'vitest'
import type { SiteDomain } from '@shared/models'
import { STATE, domainNote } from './domain-state'

const domain = (state: SiteDomain['state']): SiteDomain => ({
  hostname: 'www.bakery.com',
  state,
  message: '',
  record: { type: 'CNAME', name: 'www.bakery.com', value: 'sites.forge-app.site' },
  apex: false
})

describe('domain states', () => {
  it('says live, failed or setting up', () => {
    expect(domainNote(domain('live'))).toBe('Live')
    expect(domainNote(domain('failed'))).toBe('Needs attention')
    expect(domainNote(domain('verify'))).toBe('Setting up')
    expect(domainNote(domain('certificate'))).toBe('Setting up')
  })
  it('has words and an icon for every state', () => {
    expect(STATE.certificate).toEqual({ label: 'Getting https', icon: 'loading' })
    expect(Object.keys(STATE).sort()).toEqual(['certificate', 'dns', 'failed', 'live', 'verify'])
  })
})
