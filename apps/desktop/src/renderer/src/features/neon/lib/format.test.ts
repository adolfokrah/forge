import { describe, expect, it } from 'vitest'
import { peopleCount, size } from './format'

describe('size', () => {
  it('uses bytes, KB and MB', () => {
    expect(size(512)).toBe('512 B')
    expect(size(2048)).toBe('2 KB')
    expect(size(421_888)).toBe('412 KB')
    expect(size(3 * 1024 ** 2)).toBe('3.0 MB')
  })
})

describe('peopleCount', () => {
  it('counts people, with + at the list limit', () => {
    expect(peopleCount(1)).toBe('1 person')
    expect(peopleCount(312)).toBe('312 people')
    expect(peopleCount(500)).toBe('500+ people')
  })
})
