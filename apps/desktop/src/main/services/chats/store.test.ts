import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { openDb, closeDb } from '../../lib/db'
import { createChat, deleteChat, getChat, listChats, saveMessages, setChatSession } from './store'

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

  it('keeps the agent session per chat', () => {
    const c = createChat(P)
    setChatSession(P, c.id, 'claude', 'session-1')
    expect(getChat(P, c.id).sessions).toEqual({ claude: 'session-1' })
  })

  it('does not leak chats across projects and deletes with messages', () => {
    const c = createChat(P)
    saveMessages(P, c.id, [{ role: 'user', text: 'hi' }])
    expect(() => getChat('22222222-2222-4222-8222-222222222222', c.id)).toThrow()
    deleteChat(P, c.id)
    expect(() => getChat(P, c.id)).toThrow()
  })
})
