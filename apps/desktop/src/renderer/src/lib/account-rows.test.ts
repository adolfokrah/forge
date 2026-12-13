import { describe, expect, it } from 'vitest'
import type { AgentStatus } from '@shared/models'
import { accountRows } from './account-rows'

const signedIn = (over: Partial<Extract<AgentStatus, { installed: true }>>): AgentStatus => ({
  id: 'claude',
  installed: true,
  path: '/bin/claude',
  version: '1.0',
  loggedIn: true,
  account: null,
  plan: null,
  ...over
})

describe('accountRows', () => {
  it('lists nothing before the agents are known', () => {
    expect(accountRows(null, 'Mac')).toEqual([])
  })
  it('says when an AI is not set up on this computer', () => {
    expect(accountRows([{ id: 'codex', installed: false }], 'computer')).toEqual([
      { id: 'codex', name: 'ChatGPT', detail: 'Not set up on this computer', ok: false }
    ])
  })
  it('says when an AI is signed out', () => {
    expect(accountRows([signedIn({ loggedIn: false })], 'Mac')[0]).toMatchObject({
      detail: 'Not signed in',
      ok: false
    })
  })
  it('names DeepSeek as itself, not another ChatGPT', () => {
    const rows = accountRows(
      [
        signedIn({ id: 'codex', path: '/bin/codex' }),
        signedIn({ id: 'deepseek', path: '/forge/dsh', version: '0.3.0-rc.1' })
      ],
      'Mac'
    )
    expect(rows.map((r) => r.name)).toEqual(['ChatGPT', 'DeepSeek'])
    expect(rows.every((r) => r.ok)).toBe(true)
  })
  it('shows the account and plan when known', () => {
    expect(accountRows([signedIn({ account: 'a@b.c', plan: 'Max' })], 'Mac')[0]).toEqual({
      id: 'claude',
      name: 'Claude',
      detail: 'a@b.c · Max plan',
      ok: true
    })
    expect(accountRows([signedIn({ loggedIn: null })], 'Mac')[0].detail).toBe('Signed in')
  })
})
