import { describe, expect, it } from 'vitest'
import type { ChatSummary } from '@shared/models'
import { recentChats } from './recent-chats'

const chat = (id: string, updatedAt: string, createdAt = '2026-01-01T00:00:00Z'): ChatSummary => ({
  id,
  title: id,
  createdAt,
  updatedAt,
  model: null,
  prefs: {}
})

describe('recentChats', () => {
  it('merges every project into one list, newest first', () => {
    const list = recentChats(
      [
        { projectId: 'a', chats: [chat('a1', '2026-03-01T00:00:00Z')] },
        {
          projectId: 'b',
          chats: [chat('b1', '2026-04-01T00:00:00Z'), chat('b2', '2026-02-01T00:00:00Z')]
        }
      ],
      null
    )
    expect(list.map((r) => r.chat.id)).toEqual(['b1', 'a1', 'b2'])
    expect(list[1].projectId).toBe('a')
  })

  it('leaves out never-used chats, except the open one', () => {
    const blank = chat('new', '2026-05-01T00:00:00Z', '2026-05-01T00:00:00Z')
    expect(recentChats([{ projectId: 'a', chats: [blank] }], null)).toEqual([])
    expect(recentChats([{ projectId: 'a', chats: [blank] }], 'new')).toHaveLength(1)
  })
})
