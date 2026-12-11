import { describe, expect, it } from 'vitest'
import { rectOf } from './frame-rect'

describe('rectOf', () => {
  it('reads the element position and size', () => {
    const el = document.createElement('div')
    el.getBoundingClientRect = () => ({ left: 1, top: 2, width: 3, height: 4 }) as DOMRect
    expect(rectOf(el)).toEqual({ x: 1, y: 2, width: 3, height: 4 })
  })
})
