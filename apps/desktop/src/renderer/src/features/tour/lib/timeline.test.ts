import { describe, expect, it } from 'vitest'
import {
  cameraTransform,
  chapterAt,
  easeInOut,
  isClicking,
  keepInView,
  loopOpacity,
  resolveCamera,
  resolveMoves,
  streamAt,
  typedAt,
  valueAt
} from './timeline'

describe('valueAt', () => {
  const keys = [
    { at: 1, value: [0, 10] },
    { at: 3, value: [100, 30] }
  ]

  it('holds the first value before the first key', () => {
    expect(valueAt(keys, 0)).toEqual([0, 10])
  })

  it('holds the last value after the last key', () => {
    expect(valueAt(keys, 9)).toEqual([100, 30])
  })

  it('is halfway at the midpoint (the ease is symmetric)', () => {
    expect(valueAt(keys, 2)).toEqual([50, 20])
  })

  it('jumps on two keys at the same time', () => {
    expect(
      valueAt(
        [
          { at: 1, value: [0] },
          { at: 1, value: [5] }
        ],
        1
      )
    ).toEqual([0])
    expect(
      valueAt(
        [
          { at: 1, value: [0] },
          { at: 1, value: [5] }
        ],
        1.1
      )
    ).toEqual([5])
  })

  it('returns nothing without keys', () => {
    expect(valueAt([], 1)).toEqual([])
  })
})

describe('easeInOut', () => {
  it('starts at 0, ends at 1, and is slow at both ends', () => {
    expect(easeInOut(0)).toBe(0)
    expect(easeInOut(1)).toBe(1)
    expect(easeInOut(0.1)).toBeLessThan(0.1)
    expect(easeInOut(0.9)).toBeGreaterThan(0.9)
  })
})

describe('typedAt', () => {
  it('types evenly between start and end', () => {
    expect(typedAt('abcd', 1, 2, 0.5)).toBe('')
    expect(typedAt('abcd', 1, 2, 1.5)).toBe('ab')
    expect(typedAt('abcd', 1, 2, 3)).toBe('abcd')
  })
})

describe('isClicking', () => {
  it('shows a click just after it happens', () => {
    expect(isClicking([2], 1.9)).toBe(false)
    expect(isClicking([2], 2.1)).toBe(true)
    expect(isClicking([2], 2.5)).toBe(false)
  })
})

describe('cameraTransform', () => {
  it('leaves the stage alone at scale 1', () => {
    expect(cameraTransform({ x: 50, y: 50, scale: 1 }, 640, 400)).toEqual({
      tx: 0,
      ty: 0,
      scale: 1
    })
  })

  it('centres the point it looks at', () => {
    expect(cameraTransform({ x: 320, y: 200, scale: 2 }, 640, 400)).toEqual({
      tx: -320,
      ty: -200,
      scale: 2
    })
  })

  it('never shows past the stage edges', () => {
    expect(cameraTransform({ x: 0, y: 400, scale: 2 }, 640, 400)).toEqual({
      tx: 0,
      ty: -400,
      scale: 2
    })
  })
})

describe('loopOpacity', () => {
  it('fades in, holds, and fades out', () => {
    expect(loopOpacity(0, 15)).toBe(0)
    expect(loopOpacity(0.25, 15)).toBeCloseTo(0.5)
    expect(loopOpacity(7, 15)).toBe(1)
    expect(loopOpacity(15, 15)).toBe(0)
  })
})

describe('resolveMoves', () => {
  const anchors = { send: { x: 10, y: 20 } }

  it('aims at named parts and fixed points', () => {
    expect(
      resolveMoves(
        [
          { at: 0, to: { x: 1, y: 2 } },
          { at: 1, to: 'send' }
        ],
        anchors,
        { x: 0, y: 0 }
      )
    ).toEqual([
      { at: 0, value: [1, 2] },
      { at: 1, value: [10, 20] }
    ])
  })

  it('stays put when a part is not on screen', () => {
    expect(resolveMoves([{ at: 2, to: 'gone' }], anchors, { x: 5, y: 6 })).toEqual([
      { at: 2, value: [5, 6] }
    ])
  })
})

describe('resolveCamera', () => {
  it('looks at the whole window at zoom 1 for null', () => {
    expect(
      resolveCamera(
        [
          { at: 0, to: null, zoom: 3 },
          { at: 1, to: { x: 9, y: 9 }, zoom: 2 }
        ],
        {},
        { x: 640, y: 400 }
      )
    ).toEqual([
      { at: 0, value: [640, 400, 1] },
      { at: 1, value: [9, 9, 2] }
    ])
  })
})

describe('chapters', () => {
  const chapters = [
    { at: 0, label: 'a' },
    { at: 10, label: 'b' }
  ]

  it('finds the chapter playing', () => {
    expect(chapterAt(chapters, 3)).toBe(0)
    expect(chapterAt(chapters, 12)).toBe(1)
  })
})

describe('keepInView', () => {
  const cam = { x: 300, y: 200, scale: 2 }

  it('leaves the camera alone when the cursor is in view', () => {
    expect(keepInView(cam, { x: 320, y: 210 }, 1280, 800)).toEqual(cam)
  })

  it('follows a cursor that would leave the frame', () => {
    // At zoom 2 the view is 640 wide: 300 ± 320, less a 60px margin.
    expect(keepInView(cam, { x: 900, y: 200 }, 1280, 800).x).toBe(640)
    expect(keepInView(cam, { x: 300, y: 0 }, 1280, 800).y).toBe(140)
  })
})

describe('streamAt', () => {
  it('streams a reply in after it starts', () => {
    expect(streamAt('abcdefghij', 1, 0.5, 10)).toBeNull()
    expect(streamAt('abcdefghij', 1, 1.5, 10)).toBe('abcde')
    expect(streamAt('abcdefghij', 1, 5, 10)).toBe('abcdefghij')
  })
})
