import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { openDb, closeDb } from '../../lib/db'
import {
  chatSeen,
  clearAgentSessions,
  createChat,
  deleteChat,
  getChat,
  listChats,
  saveMessages,
  setChatSession,
  setChatSeen
} from './store'

const P = '11111111-1111-4111-8111-111111111111'

beforeAll(() => openDb(':memory:'))
afterAll(() => closeDb())

describe('chat store (SQLite)', () => {
  it('creates, saves and lists chats newest first, titled by the first message', async () => {
    const a = createChat(P)
    await new Promise((r) => setTimeout(r, 5))
    const b = createChat(P)
    saveMessages(P, a.id, [
      { role: 'user', text: 'Build a landing page for Brewline' },
      { role: 'assistant' }
    ])
    const list = listChats(P)
    expect(list[0]).toMatchObject({ id: a.id, title: 'Build a landing page for Brewline' })
    expect(list.map((c) => c.id)).toContain(b.id)
    expect(getChat(P, a.id).messages).toHaveLength(2)
  })

  it('names the model of each chat’s latest reply, for its AI’s tile', () => {
    const c = createChat(P)
    expect(listChats(P).find((x) => x.id === c.id)?.model).toBeNull()
    const saved = saveMessages(P, c.id, [
      { role: 'user', text: 'hi' },
      { role: 'assistant', model: 'grok-4.6' },
      { role: 'user', text: 'again' },
      { role: 'assistant', model: 'claude-opus-5-5' },
      { role: 'user', text: 'one more' }
    ])
    expect(saved.model).toBe('claude-opus-5-5')
    expect(listChats(P).find((x) => x.id === c.id)?.model).toBe('claude-opus-5-5')
    expect(getChat(P, c.id).model).toBe('claude-opus-5-5')
  })

  it('keeps the agent session per chat', () => {
    const c = createChat(P)
    setChatSession(P, c.id, 'claude', 'session-1')
    expect(getChat(P, c.id).sessions).toEqual({ claude: 'session-1' })
  })

  it('forgets one AI’s sessions and seen counts when its account changes', () => {
    const c = createChat(P)
    setChatSession(P, c.id, 'claude', 'old-claude-session')
    setChatSession(P, c.id, 'codex', 'codex-session')
    setChatSeen(P, c.id, 'claude', 4)
    setChatSeen(P, c.id, 'codex', 2)
    clearAgentSessions('claude')
    expect(getChat(P, c.id).sessions).toEqual({ codex: 'codex-session' })
    expect(chatSeen(P, c.id)).toEqual({ codex: 2 })
  })

  it('clears whichever AI signed out, leaving the others', () => {
    const c = createChat(P)
    for (const a of ['claude', 'codex', 'deepseek', 'antigravity'] as const) {
      setChatSession(P, c.id, a, `${a}-session`)
      setChatSeen(P, c.id, a, 3)
    }
    clearAgentSessions('deepseek')
    expect(getChat(P, c.id).sessions).toEqual({
      claude: 'claude-session',
      codex: 'codex-session',
      antigravity: 'antigravity-session'
    })
    expect(chatSeen(P, c.id)).toEqual({ claude: 3, codex: 3, antigravity: 3 })
  })

  it('does not leak chats across projects and deletes with messages', () => {
    const c = createChat(P)
    saveMessages(P, c.id, [{ role: 'user', text: 'hi' }])
    expect(() => getChat('22222222-2222-4222-8222-222222222222', c.id)).toThrow()
    deleteChat(P, c.id)
    expect(() => getChat(P, c.id)).toThrow()
  })
})
