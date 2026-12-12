import { describe, expect, it } from 'vitest'
import { CATCH_UP_HEADING, catchUp, chatRecap, RECAP_HEADING, seenAfterReply } from './recap'

const user = (text: string): unknown => ({ role: 'user', text, attachments: [] })
const ai = (text: string, extra: unknown[] = []): unknown => ({
  role: 'assistant',
  status: 'done',
  error: null,
  parts: [...extra, { kind: 'text', text }]
})

describe('chat recap for a fresh AI conversation', () => {
  it('is null for a new chat', () => {
    expect(chatRecap([], 'Make a shop')).toBeNull()
    // Only the message being sent and its empty reply.
    expect(
      chatRecap(
        [user('Make a shop'), { role: 'assistant', parts: [], status: 'working' }],
        'Make a shop'
      )
    ).toBeNull()
  })

  it('keeps what was said, not tool output, and leaves out the message being sent', () => {
    const steps = {
      kind: 'steps',
      steps: [{ id: 's', label: 'Ran npm install', detail: 'SECRET=1' }]
    }
    const recap = chatRecap(
      [
        user('Make a shop'),
        ai('Built the shop.', [steps]),
        user('Make it blue'),
        { role: 'assistant', parts: [], status: 'working' }
      ],
      'Make it blue'
    )!
    expect(recap.startsWith(RECAP_HEADING)).toBe(true)
    expect(recap).toContain('Person: Make a shop\n\nAI: Built the shop.')
    expect(recap).not.toContain('Make it blue')
    expect(recap).not.toContain('SECRET')
    expect(recap).not.toContain('npm install')
  })

  it('clips long messages and drops the oldest when too long', () => {
    const long = 'x'.repeat(5000)
    const many = Array.from({ length: 30 }, (_, i) => [user(`q${i} ${long}`), ai(`a${i}`)]).flat()
    const recap = chatRecap(many, 'next')!
    expect(recap).not.toContain('q0 ')
    expect(recap).toContain('a29')
    expect(recap.length).toBeLessThan(12_000 + 200)
    expect(recap).toContain('…')
  })
})

describe('catch-up for an AI picking its conversation back up', () => {
  it('carries only what was said since its last reply', () => {
    const waiting = { role: 'assistant', parts: [], status: 'working' }
    // Claude answers the first message: it has seen 2 messages after that.
    const first = [user('Make a shop'), waiting]
    const seen = seenAfterReply(first, 'Make a shop')
    expect(seen).toBe(2)
    // Then GPT answers one, and the person switches back to Claude.
    const chat = [
      user('Make a shop'),
      ai('Built the shop.'),
      user('Add a video'),
      ai('Added the skyline video.'),
      user('Make it loop'),
      waiting
    ]
    const missed = catchUp(chat, 'Make it loop', seen)!
    expect(missed.startsWith(CATCH_UP_HEADING)).toBe(true)
    expect(missed).toContain('Person: Add a video\n\nAI: Added the skyline video.')
    expect(missed).not.toContain('Built the shop.')
    expect(missed).not.toContain('Make it loop')
  })

  it('is null when nothing was missed or it is not known', () => {
    const chat = [
      user('Make a shop'),
      ai('Built it.'),
      user('Blue'),
      { role: 'assistant', parts: [] }
    ]
    expect(catchUp(chat, 'Blue', 2)).toBeNull()
    expect(catchUp(chat, 'Blue', undefined)).toBeNull()
  })
})
