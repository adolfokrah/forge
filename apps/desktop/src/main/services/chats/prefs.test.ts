import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { closeDb, openDb } from '../../lib/db'
import { setPermissionLevel } from '../settings/permissions'
import { createChat, getChat, listChats, readPrefs } from './store'
import { chatPermissionLevel, onChatPermissionChange, setChatPrefs } from './prefs'

const P = '22222222-2222-4222-8222-222222222222'

beforeAll(() => openDb(':memory:'))
afterAll(() => closeDb())

describe('each chat’s own choices', () => {
  it('lets two chats keep different models, thinking and permission levels', () => {
    const a = createChat(P, { model: 'grok-4.6', effort: 'high', permissions: 'ask' })
    const b = createChat(P, { model: 'claude-opus-5-5', effort: 'low', permissions: 'skip' })
    setChatPrefs(P, a.id, { model: 'muse-spark-1.3' })
    expect(getChat(P, a.id).prefs).toEqual({
      model: 'muse-spark-1.3',
      effort: 'high',
      permissions: 'ask'
    })
    expect(listChats(P).find((c) => c.id === b.id)?.prefs).toEqual({
      model: 'claude-opus-5-5',
      effort: 'low',
      permissions: 'skip'
    })
    expect(chatPermissionLevel(P, a.id)).toBe('ask')
    expect(chatPermissionLevel(P, b.id)).toBe('skip')
  })

  it('follows the project’s level only in a chat without its own', () => {
    const old = createChat(P)
    const own = createChat(P, { permissions: 'ask' })
    const heard: string[] = []
    const stopOld = onChatPermissionChange(P, old.id, (l) => heard.push(`old:${l}`))
    const stopOwn = onChatPermissionChange(P, own.id, (l) => heard.push(`own:${l}`))
    setPermissionLevel(P, 'auto')
    expect(chatPermissionLevel(P, old.id)).toBe('auto')
    expect(chatPermissionLevel(P, own.id)).toBe('ask')
    setChatPrefs(P, own.id, { permissions: 'skip' })
    expect(heard).toEqual(['old:auto', 'own:skip'])
    stopOld()
    stopOwn()
  })

  it('reads only choices Forge knows', () => {
    expect(readPrefs('{"model":"x","effort":"max","permissions":"yolo","extra":1}')).toEqual({
      model: 'x'
    })
    expect(readPrefs('not json')).toEqual({})
  })
})
