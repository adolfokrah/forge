import { describe, expect, it } from 'vitest'
import { studioTime } from './studio-time'

describe('studioTime', () => {
  it('reads like the editor', () => {
    expect(studioTime(0)).toBe('00:00')
    expect(studioTime(7.6)).toBe('00:07')
    expect(studioTime(75)).toBe('01:15')
  })
})
