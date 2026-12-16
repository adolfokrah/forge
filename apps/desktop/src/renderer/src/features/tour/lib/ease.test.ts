import { describe, expect, it } from 'vitest'
import { clamp01, easeInOutCubic, easeOutBack, easeOutExpo, phase } from './ease'

describe('easing', () => {
  it('starts at 0 and ends at 1', () => {
    for (const f of [easeOutExpo, easeOutBack, easeInOutCubic]) {
      expect(f(0)).toBeCloseTo(0, 5)
      expect(f(1)).toBeCloseTo(1, 5)
    }
  })
  it('pops past the mark with back easing, and not with the others', () => {
    expect(Math.max(...[0.5, 0.6, 0.7, 0.8].map(easeOutBack))).toBeGreaterThan(1)
    expect(easeOutExpo(0.7)).toBeLessThanOrEqual(1)
  })
  it('measures how far through a stretch of time it is', () => {
    expect(phase(5, 4, 2)).toBe(0.5)
    expect(phase(1, 4, 2)).toBe(0)
    expect(phase(9, 4, 2)).toBe(1)
    expect(clamp01(-3)).toBe(0)
  })
})
