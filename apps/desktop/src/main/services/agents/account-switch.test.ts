import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AgentStatus } from '@shared/models'

vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  app: { getVersion: () => '0' }
}))

const { closeDb, getDb, openDb } = await import('../../lib/db')
const { chatSeen, createChat, getChat, setChatSeen, setChatSession } =
  await import('../chats/store')
const { isBlocked, recordClaudeRateLimit } = await import('../usage/usage')
const { forgetAgentAccount, noteClaudeAccount } = await import('./account-switch')

const P = '11111111-1111-4111-8111-111111111111'
const future = (): number => Math.floor(Date.now() / 1000) + 3600
const claude = (account: string): AgentStatus => ({
  id: 'claude',
  installed: true,
  path: '/bin/claude',
  version: null,
  loggedIn: true,
  account,
  plan: null
})

beforeAll(() => openDb(':memory:'))
afterAll(() => closeDb())
beforeEach(() => {
  getDb().exec('DELETE FROM chats; DELETE FROM kv')
})

describe('when a Claude account changes', () => {
  it('drops stale cached usage the first time it sees the account', () => {
    const c = createChat(P)
    setChatSession(P, c.id, 'claude', 'session-one')
    recordClaudeRateLimit({ status: 'rejected', resetsAt: future() })
    expect(isBlocked('claude')).not.toBeNull()
    noteClaudeAccount(claude('a@example.com'))
    expect(isBlocked('claude')).toBeNull()
    expect(getChat(P, c.id).sessions.claude).toBe('session-one')
  })

  it('forgets Claude sessions and limits when the account changes', () => {
    noteClaudeAccount(claude('a@example.com'))
    const c = createChat(P)
    setChatSession(P, c.id, 'claude', 'session-a')
    setChatSession(P, c.id, 'codex', 'codex-session')
    setChatSeen(P, c.id, 'claude', 5)
    recordClaudeRateLimit({ status: 'rejected', resetsAt: future() })
    noteClaudeAccount(claude('b@example.com'))
    expect(getChat(P, c.id).sessions).toEqual({ codex: 'codex-session' })
    expect(chatSeen(P, c.id)).toEqual({})
    expect(isBlocked('claude')).toBeNull()
  })

  it('keeps everything for the same account, ignoring case and spacing', () => {
    noteClaudeAccount(claude('a@example.com'))
    const c = createChat(P)
    setChatSession(P, c.id, 'claude', 'session-a')
    recordClaudeRateLimit({ status: 'rejected', resetsAt: future() })
    noteClaudeAccount(claude('  A@Example.com '))
    expect(getChat(P, c.id).sessions.claude).toBe('session-a')
    expect(isBlocked('claude')).not.toBeNull()
  })

  it('forgets both when Forge signs the account out', () => {
    const c = createChat(P)
    setChatSession(P, c.id, 'claude', 'session-a')
    setChatSeen(P, c.id, 'claude', 2)
    recordClaudeRateLimit({ status: 'rejected', resetsAt: future() })
    forgetAgentAccount('claude')
    expect(getChat(P, c.id).sessions).toEqual({})
    expect(chatSeen(P, c.id)).toEqual({})
    expect(isBlocked('claude')).toBeNull()
  })
})
