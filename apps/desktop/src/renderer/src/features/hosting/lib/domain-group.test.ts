import { describe, expect, it } from 'vitest'
import type { SiteDomain } from '@shared/models'
import { mergeGroup } from './domain-group'

const domain = (hostname: string, state: SiteDomain['state']): SiteDomain => ({
  hostname,
  state,
  message: `${hostname} is ${state}`,
  apex: !hostname.startsWith('www.'),
  unit: 'forgeai.run',
  record: { type: 'CNAME', name: hostname, value: 'sites.forge-app.site' },
  records: [
    { type: 'TXT', name: `_forge-verify.${hostname}`, value: 'forge-verify=abc' },
    { type: 'CNAME', name: hostname, value: 'sites.forge-app.site' }
  ]
})

describe('mergeGroup', () => {
  const pair = [domain('forgeai.run', 'verify'), domain('www.forgeai.run', 'verify')]

  it('is one domain named after the first listed, with all the records to add', () => {
    const m = mergeGroup(pair)
    expect(m.hostname).toBe('forgeai.run')
    expect(m.records).toHaveLength(4)
  })

  it('is only as far along as its slowest half', () => {
    expect(
      mergeGroup([domain('forgeai.run', 'live'), domain('www.forgeai.run', 'certificate')]).state
    ).toBe('certificate')
    expect(
      mergeGroup([domain('forgeai.run', 'live'), domain('www.forgeai.run', 'live')]).state
    ).toBe('live')
  })

  it('only asks for the records a half still needs', () => {
    const m = mergeGroup([domain('forgeai.run', 'live'), domain('www.forgeai.run', 'dns')])
    expect(m.records?.every((r) => r.name.includes('www'))).toBe(true)
  })

  it('warns about a missing www only for a root domain on its own', () => {
    expect(mergeGroup(pair).apex).toBe(false)
    expect(mergeGroup([domain('forgeai.run', 'verify')]).apex).toBe(true)
  })
})
