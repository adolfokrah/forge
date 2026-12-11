import { describe, expect, it } from 'vitest'
import { size, when } from './format'

describe('size', () => {
  it('uses bytes, KB and MB', () => {
    expect(size(512)).toBe('512 B')
    expect(size(2048)).toBe('2.0 KB')
    expect(size(3 * 1024 ** 2)).toBe('3.0 MB')
  })
})

describe('when', () => {
  it('is empty for text that is not a date', () => {
    expect(when('nope')).toBe('')
  })
  it('formats a real date', () => {
    expect(when('2024-05-01T10:00:00Z')).not.toBe('')
  })
})
