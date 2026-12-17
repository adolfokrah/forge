import { describe, expect, it } from 'vitest'
import type { AgentStatus } from '@shared/models'
import { accountRows as rowsFor } from './account-rows'
import { HARNESS_INFOS } from '@shared/fixtures/harness-infos'

const accountRows = (agents: AgentStatus[] | null): ReturnType<typeof rowsFor> =>
  rowsFor(agents, HARNESS_INFOS)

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
    expect(accountRows(null)).toEqual([])
  })
  it('lists only AIs downloaded on this computer', () => {
    expect(accountRows([{ id: 'codex', installed: false }])).toEqual([])
  })
  it('says when an AI is signed out', () => {
    expect(accountRows([signedIn({ loggedIn: false })])[0]).toMatchObject({
      detail: 'Not signed in',
      agent: { loggedIn: false }
    })
  })
  it('names DeepSeek as itself, not another ChatGPT', () => {
    const rows = accountRows([
      signedIn({ id: 'codex', path: '/bin/codex' }),
      signedIn({ id: 'deepseek', path: '/forge/dsh', version: '0.3.0-rc.1' })
    ])
    expect(rows.map((r) => r.name)).toEqual(['ChatGPT (Codex)', 'DeepSeek'])
    expect(rows.every((r) => r.agent.installed)).toBe(true)
  })
  it('shows the plan, or else the account, when known', () => {
    const agent = signedIn({ account: 'a@b.c', plan: 'Max' })
    expect(accountRows([agent])[0]).toEqual({
      id: 'claude',
      name: 'Claude',
      detail: 'Claude Max · signed in',
      agent
    })
    expect(accountRows([signedIn({ account: 'a@b.c' })])[0].detail).toBe('a@b.c · signed in')
    expect(accountRows([signedIn({ id: 'codex', plan: 'ChatGPT Plus' })])[0].detail).toBe(
      'ChatGPT Plus · signed in'
    )
    expect(accountRows([signedIn({ loggedIn: null })])[0].detail).toBe('Signed in')
  })
})
