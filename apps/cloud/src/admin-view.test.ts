import { describe, expect, it } from 'vitest'
import { adminDays, usageSummary } from './admin-view'

describe('adminDays', () => {
  it('defaults to 30 and stays between 1 and 90', () => {
    expect(adminDays(undefined)).toBe(30)
    expect(adminDays('-3')).toBe(1)
    expect(adminDays('400')).toBe(90)
  })
})

describe('usageSummary', () => {
  it('is null without daily rows', () => {
    expect(usageSummary({ daily: null }, 30)).toBeNull()
  })

  it('reads single counts and percentages', () => {
    const s = usageSummary(
      {
        daily: [],
        today: [{ key: 'x', count: '5' }],
        week: [],
        aiReady: [
          { key: '1', count: 3 },
          { key: '0', count: 1 }
        ]
      },
      30
    )
    expect(s?.active.today).toBe(5)
    expect(s?.active.week).toBe(0)
    expect(s?.active.month).toBeNull()
    expect(s?.aiReadyPercent).toBe(75)
  })
})
