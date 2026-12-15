import { describe, expect, it } from 'vitest'
import { attachLabel } from './annotate-text'

describe('attachLabel', () => {
  it('counts the notes', () => {
    expect(attachLabel(0)).toBe('Add to chat')
    expect(attachLabel(1)).toBe('Add 1 note to chat')
    expect(attachLabel(3)).toBe('Add 3 notes to chat')
  })
})
