import { describe, expect, it } from 'vitest'
import { reviewStateLabel } from './review-state'

describe('an earlier review’s state', () => {
  it('reads as a word', () => {
    expect(reviewStateLabel('merged')).toBe('Merged')
    expect(reviewStateLabel('open')).toBe('Open')
    expect(reviewStateLabel('closed')).toBe('Closed')
  })
})
