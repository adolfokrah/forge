// A QR-code-looking pattern for the tour's phone page (a picture, not a real code).

/** Is (row, col) inside one of the three corner squares a QR code has? */
function finderAt(row: number, col: number, size: number): boolean | null {
  for (const [r0, c0] of [
    [0, 0],
    [0, size - 7],
    [size - 7, 0]
  ]) {
    const r = row - r0
    const c = col - c0
    if (r < -1 || r > 7 || c < -1 || c > 7) continue
    // A one-cell white ring round each square.
    if (r === -1 || r === 7 || c === -1 || c === 7) return false
    const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3))
    return ring !== 2
  }
  return null
}

/** A `size` x `size` grid of dark (true) and light cells: corner squares, then noise from `seed`. */
export function qrCells(seed: number, size = 25): boolean[][] {
  let s = seed >>> 0 || 1
  const next = (): number => {
    // xorshift32: the same seed always draws the same code.
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return (s >>> 0) / 0xffffffff
  }
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => {
      const finder = finderAt(row, col, size)
      const noise = next() < 0.5
      return finder ?? noise
    })
  )
}
