import { describe, expect, it } from 'vitest'
import type { SiteDomain } from '@shared/models'
import { domainSteps, needsRecords, recordRows } from './domain-steps'

const domain = (state: SiteDomain['state'], two = true): SiteDomain => ({
  hostname: 'www.bakery.com',
  state,
  message: '',
  record: { type: 'CNAME', name: 'www.bakery.com', value: 'bakery.forge-app.site' },
  records: two
    ? [
        { type: 'TXT', name: '_forge-verify.www.bakery.com', value: 'abc' },
        { type: 'CNAME', name: 'www.bakery.com', value: 'bakery.forge-app.site' }
      ]
    : undefined,
  apex: false
})

describe('domain steps', () => {
  it('asks for the records until they check out', () => {
    expect(domainSteps(domain('verify')).map((s) => s.state)).toEqual(['done', 'current', 'todo'])
    expect(needsRecords(domain('dns'))).toBe(true)
    expect(needsRecords(domain('certificate'))).toBe(false)
  })
  it('moves on to https, then live', () => {
    expect(domainSteps(domain('certificate')).map((s) => s.state)).toEqual([
      'done',
      'done',
      'current'
    ])
    const live = domainSteps(domain('live'))
    expect(live.every((s) => s.state === 'done')).toBe(true)
    expect(live[2].title).toBe('Live')
    expect(domainSteps(domain('certificate'))[2].detail).toMatch(
      /getting the https certificate now/
    )
  })
  it('counts the records in its words', () => {
    expect(domainSteps(domain('verify'))[1].detail).toMatch(/^Add these two records/)
    expect(domainSteps(domain('verify', false))[1].detail).toMatch(/^Add this record/)
  })
  it('names records the way domain companies want', () => {
    expect(recordRows(domain('verify'))).toEqual([
      {
        type: 'TXT',
        name: '_forge-verify.www',
        full: '_forge-verify.www.bakery.com',
        value: 'abc'
      },
      { type: 'CNAME', name: 'www', full: 'www.bakery.com', value: 'bakery.forge-app.site' }
    ])
  })
})
