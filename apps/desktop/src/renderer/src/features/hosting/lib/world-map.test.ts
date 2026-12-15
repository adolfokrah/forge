import { describe, expect, it } from 'vitest'
import { cityRadius, mapHeight, shadePercent } from './world-map'

describe('world map scales', () => {
  it('shades from 15% to 100% on a square-root scale', () => {
    expect(shadePercent(0, 100)).toBe(15)
    expect(shadePercent(100, 100)).toBe(100)
    expect(shadePercent(25, 100)).toBe(58)
    expect(shadePercent(5, 0)).toBeGreaterThan(100)
  })
  it('sizes city dots from 3px to 14px', () => {
    expect(cityRadius(0, 50)).toBe(3)
    expect(cityRadius(50, 50)).toBe(14)
  })
  it('keeps the map at least 180px tall', () => {
    expect(mapHeight(100)).toBe(180)
    expect(mapHeight(1000)).toBe(480)
  })
})
