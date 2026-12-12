import { describe, expect, it } from 'vitest'
import { envRecord, envView, fingerprint } from './site-env'
import type { SiteRecord } from './sites'

const site = (over: Partial<SiteRecord> = {}): SiteRecord => ({
  name: 'shop',
  owner: 1,
  ownerLogin: 'owner',
  projectId: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-12T00:00:00.000Z',
  ...over
})

describe('a site’s live env', () => {
  it('records secret names with a fingerprint, never the value', async () => {
    const env = await envRecord(
      { STRIPE_KEY: 'sk_live_abc', DB_URL: 'postgres://x' },
      { MODE: 'prod' }
    )
    expect(Object.keys(env.secrets)).toEqual(['DB_URL', 'STRIPE_KEY'])
    expect(env.secrets.STRIPE_KEY).toBe(await fingerprint('STRIPE_KEY', 'sk_live_abc'))
    expect(JSON.stringify(env)).not.toContain('sk_live_abc')
    expect(env.vars).toEqual(['MODE'])
  })

  it('fingerprints the same value differently under another name', async () => {
    expect(await fingerprint('A', 'x')).not.toBe(await fingerprint('B', 'x'))
  })

  it('says nothing is known for a site published by an older Forge', () => {
    const v = envView(site({ serverBytes: 100 }))
    expect(v).toEqual({
      known: false,
      publishedAt: '2026-12-12T00:00:00.000Z',
      server: true,
      secrets: [],
      vars: []
    })
  })

  it('lists what a recorded site runs with', () => {
    const v = envView(site({ serverBytes: 0, env: { secrets: { A: 'h1' }, vars: ['MODE'] } }))
    expect(v.known).toBe(true)
    expect(v.server).toBe(false)
    expect(v.secrets).toEqual([{ name: 'A', hash: 'h1' }])
    expect(v.vars).toEqual(['MODE'])
  })
})
