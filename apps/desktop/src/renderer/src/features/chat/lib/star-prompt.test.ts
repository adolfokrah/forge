import { describe, expect, it } from 'vitest'
import type { Message } from '@renderer/lib/chat-messages'
import { finishedReplySince } from './star-prompt'

const reply = (status: 'working' | 'done' | 'failed', finishedAt?: number): Message => ({
  role: 'assistant',
  parts: [],
  status,
  error: status === 'failed' ? 'boom' : null,
  startedAt: 0,
  model: 'm',
  ...(finishedAt === undefined ? {} : { finishedAt })
})

describe('when to ask for a star', () => {
  it('after a reply that finished well in this session', () => {
    expect(finishedReplySince([reply('done', 20)], 10)).toBe(true)
  })

  it('not for a reply still going, one that failed, or one from an earlier session', () => {
    expect(finishedReplySince([reply('working')], 10)).toBe(false)
    expect(finishedReplySince([reply('failed', 20)], 10)).toBe(false)
    expect(finishedReplySince([reply('done', 5)], 10)).toBe(false)
    expect(finishedReplySince(undefined, 10)).toBe(false)
  })
})
