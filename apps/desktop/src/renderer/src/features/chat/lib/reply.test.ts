import { describe, expect, it } from 'vitest'
import type { Message } from '@renderer/lib/chat-messages'
import { askedBefore, elapsed, replyAgo, replyText, workingText } from './reply'

describe('reply actions', () => {
  it('copies the words without card markers', () => {
    expect(
      replyText([
        { kind: 'text', text: 'Done.\n[preview:/about]' },
        { kind: 'steps', steps: [] },
        { kind: 'text', text: 'Add Neon:\n[connect:neon]\nThen carry on.' }
      ])
    ).toBe('Done.\n\nAdd Neon:\nThen carry on.')
  })

  it('says when a reply finished', () => {
    const now = 10_000_000_000
    expect(replyAgo(now - 5_000, now)).toBe('Just now')
    expect(replyAgo(now - 60_000, now)).toBe('1m ago')
    expect(replyAgo(now - 3 * 3600_000, now)).toBe('3h ago')
    expect(replyAgo(now - 2 * 86400_000, now)).toBe('2d ago')
  })

  it('finds the message a reply answered', () => {
    const list: Message[] = [
      { role: 'user', text: 'first', attachments: [] },
      { role: 'assistant', parts: [], status: 'done', error: null },
      { role: 'user', text: 'second', attachments: [] },
      { role: 'assistant', parts: [], status: 'done', error: null }
    ]
    expect(askedBefore(list, 3)).toBe('second')
    expect(askedBefore(list, 1)).toBe('first')
    expect(askedBefore(list, 0)).toBeNull()
  })

  it('words the working line', () => {
    expect(workingText({ quiet: false, started: true, seconds: 6 })).toBe('Working · 6s')
    expect(workingText({ quiet: false, started: false, seconds: null })).toBe('Thinking…')
    expect(workingText({ quiet: true, started: true, seconds: 6 })).toMatch(/2 minutes/)
    expect(workingText({ quiet: false, started: true, waiting: true, seconds: 6 })).toBe(
      'Waiting for background work · 6s'
    )
    expect(elapsed(65)).toBe('1m 05s')
  })
})
