import { describe, expect, it } from 'vitest'
import { MANIFESTS, RESEND_ID, toInfo } from './demo-connectors'

describe('demo connectors', () => {
  it('reads the real manifests', () => {
    const resend = MANIFESTS.find((x) => x.m.id === RESEND_ID)!
    const c = toInfo(resend.m, 'icon.svg')
    expect(c.name).toBe('Resend')
    expect(c.tryAsking.length).toBeGreaterThan(0)
    expect(c.actions.every((a) => a.mode === 'always' || a.mode === 'asks')).toBe(true)
  })

  it('shows the state the clip has reached', () => {
    const { m } = MANIFESTS[0]
    expect(toInfo(m, '', { added: true, connected: true, account: 'a@b.c' })).toMatchObject({
      added: true,
      accountConnected: true,
      oauthAccount: 'a@b.c'
    })
  })
})
