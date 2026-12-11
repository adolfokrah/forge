import { describe, expect, it } from 'vitest'
import { PICK_BAR_H, pickBarAction, pickBarBounds, pickBarHtml } from './pick-bar-page'

describe('Select’s floating bar over the live preview', () => {
  it('sits at the bottom centre of the preview', () => {
    expect(pickBarBounds({ x: 100, y: 50, width: 1000, height: 700 })).toEqual({
      x: 340,
      y: 50 + 700 - PICK_BAR_H - 8,
      width: 520,
      height: PICK_BAR_H
    })
    // A narrow (phone) preview: the bar fits inside it.
    expect(pickBarBounds({ x: 0, y: 0, width: 390, height: 600 }).width).toBe(374)
  })

  it('reads which button was pressed from its address', () => {
    expect(pickBarAction('data:text/html,x#finish-1712345678')).toBe('finish')
    expect(pickBarAction('data:text/html,x#clear-1')).toBe('clear')
    expect(pickBarAction('data:text/html,x#nope-1')).toBeNull()
    expect(pickBarAction('data:text/html,x')).toBeNull()
  })

  it('draws in the theme’s colours', () => {
    expect(pickBarHtml(true)).toContain('#202020')
    expect(pickBarHtml(false)).toContain('#f8f8f8')
  })
})
