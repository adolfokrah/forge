// Rectangles in Forge's window: where the preview sits and what to photograph.

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** Fits a rectangle inside a bound, in whole pixels and at least 1x1. */
export const clamp = (r: Rect, bound: Rect): Rect => {
  const x = Math.max(bound.x, Math.floor(r.x))
  const y = Math.max(bound.y, Math.floor(r.y))
  const right = Math.min(bound.x + bound.width, Math.ceil(r.x + r.width))
  const bottom = Math.min(bound.y + bound.height, Math.ceil(r.y + r.height))
  return { x, y, width: Math.max(1, right - x), height: Math.max(1, bottom - y) }
}
