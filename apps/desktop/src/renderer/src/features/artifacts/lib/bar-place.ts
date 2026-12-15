import type { View } from '../types'

/** Above the frame: its name row (26px), the bar (40px) and a gap. */
const ABOVE = 26 + 40 + 8

/**
 * Where the selected frame's bar goes: centred over the frame, above its name row, and
 * never off the top of the board.
 */
export function barAboveFrame(
  f: { x: number; y: number; w: number },
  view: View
): { left: number; top: number } {
  return {
    left: view.x + (f.x + f.w / 2) * view.z,
    top: Math.max(8, view.y + f.y * view.z - ABOVE)
  }
}

/** The bar's centre kept inside the board (8px from each side), however wide the bar is. */
export function keepBarInside(left: number, barWidth: number, boardWidth: number): number {
  const half = barWidth / 2
  if (!barWidth || !boardWidth || barWidth + 16 >= boardWidth) return Math.max(left, half + 8)
  return Math.min(Math.max(left, half + 8), boardWidth - half - 8)
}
