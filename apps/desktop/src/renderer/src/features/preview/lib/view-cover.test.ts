import { describe, expect, it } from 'vitest'
import { covered, overlaps, sameRect } from './view-cover'

const view = { x: 100, y: 100, width: 400, height: 300 }

describe('Forge’s menus over the preview', () => {
  it('counts a menu that reaches into the preview', () => {
    expect(covered(view, [{ x: 450, y: 80, width: 120, height: 60 }])).toBe(true)
  })

  it('ignores menus beside it and hidden ones', () => {
    expect(covered(view, [{ x: 0, y: 0, width: 100, height: 100 }])).toBe(false)
    expect(covered(view, [{ x: 200, y: 200, width: 0, height: 0 }])).toBe(false)
    expect(overlaps(view, { x: 500, y: 100, width: 10, height: 10 })).toBe(false)
  })

  it('treats nearly equal boxes as the same', () => {
    expect(sameRect(view, { ...view, x: 100.2 })).toBe(true)
    expect(sameRect(view, { ...view, width: 402 })).toBe(false)
    expect(sameRect(null, null)).toBe(true)
  })
})
