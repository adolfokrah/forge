import { describe, expect, it } from 'vitest'
import type { Message, Part } from '@renderer/lib/chat-messages'
import { builtSomethingSince } from './star-prompt'

const edit: Part = {
  kind: 'steps',
  steps: [{ id: 's', label: 'Edited App.tsx', detail: 'src/App.tsx', state: 'done', added: 3 }]
}
const read: Part = {
  kind: 'steps',
  steps: [{ id: 'r', label: 'Read a file', detail: 'src/App.tsx', state: 'done' }]
}

const reply = (
  status: 'working' | 'done' | 'failed',
  parts: Part[],
  finishedAt?: number
): Message => ({
  role: 'assistant',
  parts,
  status,
  error: status === 'failed' ? 'boom' : null,
  startedAt: 0,
  model: 'm',
  ...(finishedAt === undefined ? {} : { finishedAt })
})

describe('when to ask for a star', () => {
  it('after a reply in this session that changed a file', () => {
    expect(builtSomethingSince([reply('done', [edit], 20)], 10)).toBe(true)
  })

  it('not for an answer that changed nothing, a failed or running reply, or an old one', () => {
    expect(builtSomethingSince([reply('done', [read], 20)], 10)).toBe(false)
    expect(builtSomethingSince([reply('done', [], 20)], 10)).toBe(false)
    expect(builtSomethingSince([reply('failed', [edit], 20)], 10)).toBe(false)
    expect(builtSomethingSince([reply('working', [edit])], 10)).toBe(false)
    expect(builtSomethingSince([reply('done', [edit], 5)], 10)).toBe(false)
    expect(builtSomethingSince(undefined, 10)).toBe(false)
  })
})
