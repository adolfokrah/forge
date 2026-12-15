import { describe, expect, it } from 'vitest'
import { friendlyDate } from './dates'

const now = new Date('2026-12-15T12:00:00')

describe('friendlyDate', () => {
  it('says Today and Yesterday', () => {
    expect(friendlyDate('2026-12-15T10:12:00', true, now)).toMatch(/^Today, /)
    expect(friendlyDate('2026-12-14T18:03:00', false, now)).toBe('Yesterday')
  })
  it('gives a short date otherwise, with the year only when it differs', () => {
    expect(friendlyDate('2026-12-10T09:00:00', false, now)).not.toMatch(/2026/)
    expect(friendlyDate('2025-12-10T09:00:00', false, now)).toMatch(/2025/)
  })
  it('is empty for text that is not a date', () => {
    expect(friendlyDate('nope')).toBe('')
  })
})
