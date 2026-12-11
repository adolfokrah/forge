import { describe, expect, it } from 'vitest'
import { changes, updates } from './sync-text'

describe('counts in words', () => {
  it('says one or many', () => {
    expect(changes(1)).toBe('1 change')
    expect(changes(3)).toBe('3 changes')
    expect(updates(1)).toBe('1 update')
    expect(updates(0)).toBe('0 updates')
  })
})
