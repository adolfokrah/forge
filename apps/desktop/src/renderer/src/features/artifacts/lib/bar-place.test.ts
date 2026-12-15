import { describe, expect, it } from 'vitest'
import { barAboveFrame, keepBarInside } from './bar-place'

describe('barAboveFrame', () => {
  it('centres over the frame, above its name row', () => {
    expect(barAboveFrame({ x: 100, y: 200, w: 400 }, { x: 10, y: 20, z: 0.5 })).toEqual({
      left: 10 + 300 * 0.5,
      top: 20 + 100 - 74
    })
  })
  it('stays on the board when the frame is near the top', () => {
    expect(barAboveFrame({ x: 0, y: 0, w: 100 }, { x: 0, y: 0, z: 1 }).top).toBe(8)
  })
})

describe('keepBarInside', () => {
  it('keeps the bar off the board’s edges', () => {
    expect(keepBarInside(50, 400, 1000)).toBe(208)
    expect(keepBarInside(990, 400, 1000)).toBe(792)
    expect(keepBarInside(500, 400, 1000)).toBe(500)
  })
})
