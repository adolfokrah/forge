import { describe, expect, it } from 'vitest'
import type { Version } from '@shared/models'
import { newestVersion, newVersionCount } from './history'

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
  it('never goes negative (a restore can bring back an older number)', () => {
    expect(newVersionCount([v(2)], 5)).toBe(0)
  })
  it('finds the newest version', () => {
    expect(newestVersion([v(2), v(9), v(4)])).toBe(9)
    expect(newestVersion(null)).toBe(0)
  })
})
