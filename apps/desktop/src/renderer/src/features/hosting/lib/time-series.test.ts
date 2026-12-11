import { describe, expect, it } from 'vitest'
import { niceStep } from './time-series'

describe('niceStep', () => {
  it('rounds to 1, 2 or 5 × 10ⁿ', () => {
    expect(niceStep(0)).toBe(1)
    expect(niceStep(4)).toBe(1)
    expect(niceStep(7)).toBe(2)
    expect(niceStep(18)).toBe(5)
    expect(niceStep(40)).toBe(10)
    expect(niceStep(700)).toBe(200)
  })
})
