import { describe, expect, it } from 'vitest'
import { widthLabel } from './frame-width'

describe('widthLabel', () => {
  it('names the standard widths', () => {
    expect(widthLabel({ w: 1280, size: 'desktop' })).toBe('Desktop')
    expect(widthLabel({ w: 390, size: 'desktop' })).toBe('Phone')
    expect(widthLabel({ w: 1280, size: 'section' })).toBe('Section')
  })
  it('gives other widths in pixels', () => {
    expect(widthLabel({ w: 1000.4, size: 'desktop' })).toBe('1000px')
  })
})
