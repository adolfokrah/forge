import { describe, expect, it } from 'vitest'
import { DEVICE, byVisitors, dayLabel } from './analytics-format'

describe('analytics text', () => {
  it('ranks by visitors, falling back to page views', () => {
    expect(
      byVisitors([
        { key: 'GH', visits: 5, visitors: 4 },
        { key: 'XX', visits: 3 }
      ])
    ).toEqual([
      { key: 'GH', visits: 4 },
      { key: 'XX', visits: 3 }
    ])
    expect(byVisitors()).toEqual([])
  })
  it('labels days in UTC', () => {
    expect(dayLabel('2026-12-01')).toBe(
      new Date(Date.UTC(2026, 11, 1)).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC'
      })
    )
  })
  it('names devices', () => {
    expect(DEVICE.mobile).toBe('Phone')
  })
})
