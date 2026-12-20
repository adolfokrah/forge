import { describe, expect, it } from 'vitest'
import { latestRelease, releaseFor, RELEASES } from './releases'

describe('releases', () => {
  it('finds a version and the newest one', () => {
    expect(latestRelease()).toBe(RELEASES[0])
    expect(releaseFor(RELEASES[0].version)).toBe(RELEASES[0])
    expect(releaseFor('0.0.0')).toBeUndefined()
  })

  it('gives every release 1 to 4 slides with their own ids', () => {
    for (const r of RELEASES) {
      expect(r.slides.length).toBeGreaterThan(0)
      expect(r.slides.length).toBeLessThanOrEqual(4)
      expect(new Set(r.slides.map((s) => s.id)).size).toBe(r.slides.length)
    }
  })
})
