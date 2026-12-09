import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { openDb, closeDb, getDb } from '../../lib/db'
import { createChat, deleteChat } from './store'
import { attachmentPaths, recordAttachments } from './attachments'

const P = '33333333-3333-4333-8333-333333333333'

beforeAll(() => openDb(':memory:'))
afterAll(() => closeDb())

describe('chat attachments', () => {
  it('records names, types, links and folder paths, never the file bytes', () => {
    const chat = createChat(P)
    recordAttachments(
      chat.id,
      [
        { kind: 'file', name: 'hero.png', mime: 'image/png', data: new Uint8Array([1, 2, 3]) },
        { kind: 'link', url: 'https://stripe.com/' }
      ],
      [
        { kind: 'file', name: 'hero.png', path: '.forge/attachments/hero-abc123.png' },
        {
          kind: 'link',
          url: 'https://stripe.com/',
          screenshot: '.forge/attachments/site-1.png',
          figma: false
        }
      ]
    )
    const cols = (
      getDb().prepare('PRAGMA table_info(attachments)').all() as { name: string }[]
    ).map((c) => c.name)
    expect(cols).not.toContain('data')
    expect(attachmentPaths(chat.id)).toEqual([
      '.forge/attachments/hero-abc123.png',
      '.forge/attachments/site-1.png'
    ])
  })

  it('removes the rows with the chat', () => {
    const chat = createChat(P)
    recordAttachments(
      chat.id,
      [{ kind: 'link', url: 'https://a.co/' }],
      [{ kind: 'link', url: 'https://a.co/', screenshot: null, figma: false }]
    )
    deleteChat(P, chat.id)
    expect(
      getDb().prepare('SELECT COUNT(*) AS n FROM attachments WHERE chat_id = ?').get(chat.id)
    ).toEqual({ n: 0 })
  })
})
