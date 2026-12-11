import { describe, expect, it } from 'vitest'
import { GAP, GROUP_GAP, applyPositions, freeSpot, place, sheetSpot, tidyLayout } from './layout'
import type { Board, Box } from './types'

const entry = (x: number, y: number): Board[string] => ({ x, y, notes: [], build: null })
const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

describe('freeSpot', () => {
  it('takes the wanted spot when the board is empty, rounded', () => {
    expect(freeSpot([], 100, 100, { x: 10.4, y: 20.6 })).toEqual({ x: 10, y: 21 })
  })

  it('takes the wanted spot when nothing is in the way', () => {
    const placed = [{ x: 0, y: 0, w: 100, h: 100 }]
    expect(freeSpot(placed, 100, 100, { x: 1000, y: 0 })).toEqual({ x: 1000, y: 0 })
  })

  it('keeps half a gap clear: exactly that far away is free, closer is not', () => {
    const placed = [{ x: 0, y: 0, w: 100, h: 100 }]
    expect(freeSpot(placed, 100, 100, { x: 100 + GAP / 2, y: 0 })).toEqual({
      x: 100 + GAP / 2,
      y: 0
    })
    expect(freeSpot(placed, 100, 100, { x: 100 + GAP / 2 - 1, y: 0 })).not.toEqual({
      x: 100 + GAP / 2 - 1,
      y: 0
    })
  })

  it('moves beside or below what is in the way, nearest first', () => {
    const placed = [{ x: 0, y: 0, w: 1000, h: 100 }]
    // Below (100 + GAP away) is nearer than beside (1000 + GAP away).
    expect(freeSpot(placed, 100, 100, { x: 0, y: 0 })).toEqual({ x: 0, y: 100 + GAP })
  })

  it('never lands on a placed frame', () => {
    const placed = [
      { x: 0, y: 0, w: 400, h: 400 },
      { x: 400 + GAP, y: 0, w: 400, h: 400 },
      { x: 0, y: 400 + GAP, w: 400, h: 400 }
    ]
    const spot = freeSpot(placed, 400, 400, { x: 100, y: 100 })
    for (const f of placed) expect(overlaps({ ...spot, w: 400, h: 400 }, f)).toBe(false)
  })
})

describe('place', () => {
  it('starts at the origin on an empty board', () => {
    expect(place([], 'Hero', { w: 1280, h: 800 })).toEqual({ x: 0, y: 0 })
  })

  it('goes beside its group, level with its top', () => {
    const placed = [{ x: 0, y: 50, w: 1280, h: 800, group: 'Hero' }]
    expect(place(placed, 'Hero', { w: 390, h: 800 })).toEqual({ x: 1280 + GAP, y: 50 })
  })

  it('a new group goes around where the person is looking', () => {
    const placed = [{ x: 0, y: 0, w: 100, h: 100, group: 'Hero' }]
    expect(place(placed, 'Footer', { w: 200, h: 100 }, { x: 5000, y: 5000 })).toEqual({
      x: 4900,
      y: 4950
    })
  })

  it('a new group with nowhere looked at goes in a new row below', () => {
    const placed = [{ x: 300, y: 0, w: 100, h: 500, group: 'Hero' }]
    expect(place(placed, 'Footer', { w: 100, h: 100 })).toEqual({ x: 0, y: 500 + GROUP_GAP })
  })
})

describe('sheetSpot', () => {
  const size = { w: 400, h: 300 }

  it('starts at the origin', () => {
    expect(sheetSpot([], size)).toEqual({ x: 0, y: 0 })
  })

  it('fills a row of three, level with the row’s first sheet', () => {
    const one = [{ x: 0, y: 0, w: 400, h: 300 }]
    expect(sheetSpot(one, size)).toEqual({ x: 400 + GAP, y: 0 })
    const two = [...one, { x: 400 + GAP, y: 0, w: 400, h: 300 }]
    expect(sheetSpot(two, size)).toEqual({ x: 2 * (400 + GAP), y: 0 })
  })

  it('starts a new row below the tallest sheet of the rows above', () => {
    const row = [0, 1, 2].map((i) => ({ x: i * (400 + GAP), y: 0, w: 400, h: i === 1 ? 500 : 300 }))
    expect(sheetSpot(row, size)).toEqual({ x: 0, y: 500 + GAP })
  })
})

describe('tidyLayout', () => {
  it('is empty for no frames', () => {
    expect(tidyLayout([])).toEqual({})
  })

  it('makes a row per group, big sizes first, rows in the order they sit', () => {
    const frames = [
      { id: 'phone', group: 'Hero', size: 'phone' as const, x: 0, y: 0, w: 390, h: 800 },
      { id: 'desk', group: 'Hero', size: 'desktop' as const, x: 900, y: 0, w: 1280, h: 900 },
      { id: 'foot', group: 'Footer', size: 'section' as const, x: 0, y: 3000, w: 1280, h: 560 }
    ]
    expect(tidyLayout(frames)).toEqual({
      desk: { x: 0, y: 0 },
      phone: { x: 1280 + GAP, y: 0 },
      foot: { x: 0, y: 900 + GROUP_GAP }
    })
  })

  it('keeps the current left-to-right order within a size', () => {
    const frames = [
      { id: 'b', group: 'G', size: 'desktop' as const, x: 500, y: 0, w: 100, h: 100 },
      { id: 'a', group: 'G', size: 'desktop' as const, x: 0, y: 0, w: 100, h: 100 }
    ]
    expect(tidyLayout(frames)).toEqual({ a: { x: 0, y: 0 }, b: { x: 100 + GAP, y: 0 } })
  })
})

describe('applyPositions', () => {
  it('moves frames, rounded, and returns where they were', () => {
    const board: Board = { a: entry(0, 0) }
    expect(applyPositions(board, { a: { x: 10.4, y: 20.6 } })).toEqual({ a: { x: 0, y: 0 } })
    expect(board.a).toMatchObject({ x: 10, y: 21 })
  })

  it('skips frames not on the board and places that are not numbers', () => {
    const board: Board = { a: entry(5, 5) }
    const before = applyPositions(board, {
      gone: { x: 1, y: 1 },
      a: { x: NaN, y: 1 }
    })
    expect(before).toEqual({})
    expect(board).toEqual({ a: entry(5, 5) })
    expect(applyPositions(board, { a: null as unknown as { x: number; y: number } })).toEqual({})
  })

  it('does nothing for no positions', () => {
    expect(applyPositions({ a: entry(1, 1) }, {})).toEqual({})
  })
})
