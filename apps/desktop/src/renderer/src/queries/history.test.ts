import { describe, expect, it } from 'vitest'
import type { Version } from '@shared/models'
import { newestVersion, newVersionCount, seenIsStale } from './history'

const v = (number: number): Version => ({
  hash: `h${number}`,
  number,
  title: `v${number}`,
  summary: null,
  date: '2026-12-09T10:00:00Z',
  current: false
})

describe('History tab badge', () => {
  it('counts versions saved since the person last looked', () => {
    expect(newVersionCount([v(7), v(6), v(5)], 4)).toBe(3)
    expect(newVersionCount([v(7), v(6)], 7)).toBe(0)
  })
  it('shows nothing before there is something to compare with', () => {
    expect(newVersionCount([v(3)], undefined)).toBe(0)
    expect(newVersionCount(null, 2)).toBe(0)
    expect(newVersionCount([], 2)).toBe(0)
  })
  it('ignores a seen number from before the listed versions (old 500 cap)', () => {
    const newest500 = Array.from({ length: 500 }, (_, i) => v(1891 - i))
    expect(seenIsStale(newest500, 500)).toBe(true)
    expect(newVersionCount(newest500, 500)).toBe(0)
    expect(newVersionCount(newest500, 1889)).toBe(2)
    // A new project: nothing seen yet (0), then its first version.
    expect(seenIsStale([v(1)], 0)).toBe(false)
    expect(newVersionCount([v(1)], 0)).toBe(1)
  })

  it('never goes negative (a restore can bring back an older number)', () => {
    expect(newVersionCount([v(2)], 5)).toBe(0)
  })
  it('finds the newest version', () => {
    expect(newestVersion([v(2), v(9), v(4)])).toBe(9)
    expect(newestVersion(null)).toBe(0)
  })
})
