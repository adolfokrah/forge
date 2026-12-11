import type { Stroke } from '../types'

/** The line or label under a point (frame pixels), topmost first. */
export function markAt(
  strokes: Stroke[] | undefined,
  pt: [number, number],
  z: number
): number | null {
  const list = strokes ?? []
  const near = 10 / z
  for (let i = list.length - 1; i >= 0; i--) {
    const m = list[i]
    if (m.kind === 'text') {
      const [x, y] = m.pts[0]
      const w = m.text.length * m.size * 0.6
      if (
        pt[0] >= x - near &&
        pt[0] <= x + w + near &&
        pt[1] >= y - near &&
        pt[1] <= y + m.size * 1.3 + near
      )
        return i
    } else if (m.pts.some(([x, y]) => Math.hypot(x - pt[0], y - pt[1]) < near + m.size)) return i
  }
  return null
}
