import { describe, expect, it } from 'vitest'
import { chatRecap, RECAP_HEADING } from './recap'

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
