import { describe, expect, it } from 'vitest'
import { IPHONE_POINTS, iphoneSize } from './iphone'

describe('the iPhone frame', () => {
  it('keeps a real device’s proportions', () => {
    const { device, screen } = iphoneSize(262)
    expect(device.height / device.width).toBeCloseTo(146.6 / 71.5, 1)
    expect(screen.height / screen.width).toBeCloseTo(IPHONE_POINTS.height / IPHONE_POINTS.width, 3)
    expect(screen.scale * IPHONE_POINTS.width).toBeCloseTo(screen.width, 3)
    expect(device.radius).toBeGreaterThan(screen.radius)
  })
})
