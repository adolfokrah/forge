import { describe, expect, it } from 'vitest'
import { shortAgo } from './short-ago'

const NOW = new Date('2026-12-15T12:00:00Z').getTime()
const ago = (seconds: number): string => new Date(NOW - seconds * 1000).toISOString()

describe('shortAgo', () => {
  it('reads like the sidebar: now, minutes, hours, days, weeks', () => {
    expect(shortAgo(ago(20), NOW)).toBe('now')
    expect(shortAgo(ago(5 * 60), NOW)).toBe('5m')
    expect(shortAgo(ago(2 * 3600), NOW)).toBe('2h')
    expect(shortAgo(ago(3 * 86400), NOW)).toBe('3d')
    expect(shortAgo(ago(8 * 86400), NOW)).toBe('1w')
  })

  it('gives the date past a month', () => {
    expect(shortAgo(ago(60 * 86400), NOW)).not.toMatch(/^\d+[mhdw]$/)
  })
})
