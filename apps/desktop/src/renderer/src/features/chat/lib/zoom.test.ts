import { describe, expect, it } from 'vitest'
import { MAX_SCALE, fitScale, zoomAround, zoomLabel } from './zoom'

describe('image viewer zoom', () => {
  it('fits big images and leaves small ones at 100%', () => {
    expect(fitScale({ w: 4000, h: 2000 }, { w: 1000, h: 800 })).toBe(0.25)
    expect(fitScale({ w: 300, h: 200 }, { w: 1000, h: 800 })).toBe(1)
  })

  it('zooms around the pointer so that spot stays under it', () => {
    const v = zoomAround({ scale: 1, x: 0, y: 0 }, 2, { x: 100, y: 50 })
    expect(v).toEqual({ scale: 2, x: -100, y: -50 })
    // The point under the pointer maps to the same image spot before and after.
    expect((100 - v.x) / v.scale).toBe(100)
  })

  it('stops at the largest zoom and labels it', () => {
    expect(zoomAround({ scale: 6, x: 0, y: 0 }, 4, { x: 0, y: 0 }).scale).toBe(MAX_SCALE)
    expect(zoomLabel(0.854)).toBe('85%')
  })
})
