import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { activityPoints, lastDays, money, num, ofKind, osName, perDay, top } from './admin-stats'

describe('num and money', () => {
  it('shows a dash when unknown', () => {
    expect(num(null)).toBe('—')
    expect(num(undefined)).toBe('—')
    expect(money(undefined)).toBe('—')
  })
  it('formats known values', () => {
    expect(num(0)).toBe('0')
    expect(money(1250, 'usd')).toContain('12.50')
  })
})

describe('perDay and lastDays', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(Date.UTC(2026, 0, 10, 15)))
  })
  afterEach(() => {
    vi.useRealTimers()
  })
  const rows = [
    { key: '2026-01-10', count: 2 },
    { key: '2026-01-10T03', count: 1 },
    { key: '2026-01-08', count: 4 },
    { key: '2025-12-01', count: 9 }
  ]
  it('fills every day in the range, oldest first', () => {
    expect(perDay(3, rows).values).toEqual([4, 0, 3])
    expect(perDay(3, rows).labels).toHaveLength(3)
  })
  it('totals the range', () => {
    expect(lastDays(rows, 3)).toBe(7)
  })
})

describe('top and ofKind', () => {
  it('drops empty keys', () => {
    expect(
      top([
        { key: '', count: 1 },
        { key: 'x', count: 2 }
      ])
    ).toEqual([{ key: 'x', visits: 2 }])
    expect(top(null)).toEqual([])
  })
  it('keeps one kind, biggest first', () => {
    const rows = [
      { key: 'a', count: 1, kind: 'install' },
      { key: 'b', count: 5, kind: 'install' },
      { key: 'c', count: 9, kind: 'update' }
    ]
    expect(ofKind(rows, 'install')).toEqual([
      { key: 'b', count: 5 },
      { key: 'a', count: 1 }
    ])
  })
})

describe('activityPoints and osName', () => {
  it('lines the three series up by day', () => {
    const pts = activityPoints(
      { labels: ['Jan 1', 'Jan 2'], values: [3, 4] },
      { values: [1] },
      { values: [7, 8] }
    )
    expect(pts).toEqual([
      { label: 'Jan 1', active: 3, downloads: 1, checks: 7 },
      { label: 'Jan 2', active: 4, downloads: 0, checks: 8 }
    ])
  })
  it('names systems', () => {
    expect(osName('mac')).toBe('macOS')
    expect(osName('windows')).toBe('Windows')
    expect(osName('linux')).toBe('Linux')
  })
})
