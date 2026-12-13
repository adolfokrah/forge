import { describe, expect, it } from 'vitest'
import type { SiteDomain } from '@shared/models'
import { providerName, recordsOf } from './dns-names'

describe('providerName', () => {
  const www = { hostname: 'www.bakery.com', apex: false }
  const root = { hostname: 'bakery.com', apex: true }
  it('gives the part before the domain that was bought', () => {
    expect(providerName('www.bakery.com', www)).toBe('www')
    expect(providerName('_forge-verify.www.bakery.com', www)).toBe('_forge-verify.www')
  })
  it('keeps a subdomain as its own host', () => {
    const shop = { hostname: 'shop.bakery.com', apex: false }
    expect(providerName('shop.bakery.com', shop)).toBe('shop')
    expect(providerName('_forge-verify.shop.bakery.com', shop)).toBe('_forge-verify.shop')
  })
  it('keeps every label of a deeper subdomain', () => {
    const deep = { hostname: 'www.shop.bakery.com', apex: false }
    expect(providerName('www.shop.bakery.com', deep)).toBe('www.shop')
    expect(providerName('_forge-verify.www.shop.bakery.com', deep)).toBe('_forge-verify.www.shop')
  })
  it('uses @ for the root and keeps the proof name relative to it', () => {
    expect(providerName('bakery.com', root)).toBe('@')
    expect(providerName('_forge-verify.bakery.com', root)).toBe('_forge-verify')
  })
  it('works for country-code endings like .com.gh and .com.au', () => {
    const ghana = { hostname: 'www.enterprise.marketresearch.com.gh', apex: false }
    expect(providerName('www.enterprise.marketresearch.com.gh', ghana)).toBe('www.enterprise')
    expect(providerName('_forge-verify.www.enterprise.marketresearch.com.gh', ghana)).toBe(
      '_forge-verify.www.enterprise'
    )
    const au = { hostname: 'www.shop.example.com.au', apex: false }
    expect(providerName('www.shop.example.com.au', au)).toBe('www.shop')
  })
  it('works for two-part endings like .co.uk', () => {
    expect(
      providerName('_forge-verify.bakery.co.uk', { hostname: 'bakery.co.uk', apex: true })
    ).toBe('_forge-verify')
  })
})

describe('recordsOf', () => {
  const record = { type: 'CNAME' as const, name: 'www.bakery.com', value: 'sites.forge-app.site' }
  const base = {
    hostname: 'www.bakery.com',
    state: 'verify' as const,
    message: '',
    record,
    apex: false
  }
  it('falls back to the CNAME for older servers', () => {
    expect(recordsOf(base as SiteDomain)).toEqual([record])
  })
  it('lists the TXT proof first when there is one', () => {
    const txt = {
      type: 'TXT' as const,
      name: '_forge-verify.www.bakery.com',
      value: 'forge-verify=abc'
    }
    expect(recordsOf({ ...base, records: [txt, record] }).map((r) => r.type)).toEqual([
      'TXT',
      'CNAME'
    ])
  })
})
