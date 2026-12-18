import { describe, expect, it } from 'vitest'
import { keepBaseline, takeBaseline } from './turn-baseline'

describe('the starting point of chats running side by side', () => {
  it('gives the last chat to finish the first chat’s starting point', () => {
    keepBaseline('p', { approvedBefore: true, before: 'first' })
    keepBaseline('p', { approvedBefore: false, before: 'second' })
    expect(takeBaseline('p', { approvedBefore: false, before: 'second' })).toEqual({
      approvedBefore: true,
      before: 'first'
    })
    // Taken once: the next reply starts afresh.
    expect(takeBaseline('p', { approvedBefore: false, before: 'own' }).before).toBe('own')
  })
})
