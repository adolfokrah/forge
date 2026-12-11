import { describe, expect, it } from 'vitest'
import { clamp } from './rect'

describe('fitting a picture area inside the preview', () => {
  const bound = { x: 100, y: 50, width: 800, height: 600 }

  it('keeps an area that already fits, rounded outwards to whole pixels', () => {
    expect(clamp({ x: 120.4, y: 60.6, width: 50.2, height: 20.1 }, bound)).toEqual({
      x: 120,
      y: 60,
      width: 51,
      height: 21
    })
  })

  it('cuts off what spills outside the preview', () => {
    expect(clamp({ x: 50, y: 0, width: 200, height: 100 }, bound)).toEqual({
      x: 100,
      y: 50,
      width: 150,
      height: 50
    })
  })

  it('never returns an empty area', () => {
    expect(clamp({ x: 2000, y: 2000, width: 10, height: 10 }, bound)).toEqual({
      x: 2000,
      y: 2000,
      width: 1,
      height: 1
    })
  })
})
