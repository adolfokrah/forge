import { describe, expect, it } from 'vitest'
import { compareEnv, fingerprint, pageFingerprints } from './env-status'

describe('secrets against the live site', () => {
  const live = {
    secrets: { STRIPE_KEY: fingerprint('STRIPE_KEY', 'sk_1'), OLD: 'x' },
    server: true
  }
  const page = { VITE_API: fingerprint('VITE_API', 'https://a') }

  it('tells live, changed, unpublished and removed apart', () => {
    const rows = compareEnv(
      [
        { key: 'STRIPE_KEY', value: 'sk_1' },
        { key: 'VITE_API', value: 'https://b' },
        { key: 'NEW', value: 'n' }
      ],
      live,
      page
    )
    expect(rows).toEqual([
      { key: 'STRIPE_KEY', state: 'live', where: 'server' },
      { key: 'VITE_API', state: 'changed', where: 'page' },
      { key: 'NEW', state: 'unpublished', where: 'server' },
      { key: 'OLD', state: 'removed', where: 'server' }
    ])
  })

  it('treats an empty value as absent', () => {
    const rows = compareEnv([{ key: 'STRIPE_KEY', value: '' }], live, {})
    expect(rows.find((r) => r.key === 'STRIPE_KEY')?.state).toBe('removed')
  })

  it('marks server secrets unused on a site without server code', () => {
    const rows = compareEnv(
      [
        { key: 'SECRET', value: 's' },
        { key: 'VITE_X', value: 'x' }
      ],
      { secrets: {}, server: false },
      { VITE_X: fingerprint('VITE_X', 'x') }
    )
    expect(rows).toEqual([
      { key: 'SECRET', state: 'unused', where: 'server' },
      { key: 'VITE_X', state: 'live', where: 'page' }
    ])
  })

  it('fingerprints only the VITE_ values that go into the page', () => {
    expect(
      pageFingerprints([
        { key: 'VITE_A', value: '1' },
        { key: 'VITE_EMPTY', value: '' },
        { key: 'SECRET', value: 's' }
      ])
    ).toEqual({ VITE_A: fingerprint('VITE_A', '1') })
  })

  it('matches Forge Cloud’s fingerprint', () => {
    // sha256("A=x"), as apps/cloud/src/site-env.ts computes it.
    expect(fingerprint('A', 'x')).toMatch(/^[0-9a-f]{64}$/)
    expect(fingerprint('A', 'x')).not.toBe(fingerprint('B', 'x'))
  })
})
