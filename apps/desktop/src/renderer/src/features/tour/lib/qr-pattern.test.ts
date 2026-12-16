import { describe, expect, it } from 'vitest'
import { qrCells } from './qr-pattern'

describe('qrCells', () => {
  it('draws the three corner squares', () => {
    const g = qrCells(7)
    expect(g).toHaveLength(25)
    for (const [r, c] of [
      [0, 0],
      [0, 24],
      [24, 0]
    ])
      expect(g[r][c]).toBe(true)
    // Each square's white ring, then its dark centre.
    expect(g[1][1]).toBe(false)
    expect(g[3][3]).toBe(true)
    expect(g[7][7]).toBe(false)
  })
  it('draws the same code for the same seed', () => {
    expect(qrCells(42)).toEqual(qrCells(42))
    expect(qrCells(42)).not.toEqual(qrCells(43))
  })
})
