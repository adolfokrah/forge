// The image viewer's zoom: how big, and where the image sits, in screen pixels.

export const MIN_SCALE = 0.1
export const MAX_SCALE = 8

/** A zoom and the image's offset from the centre of the view. */
export interface ZoomView {
  scale: number
  x: number
  y: number
}

/** The scale that fits an image inside a box (never enlarging past 100%). */
export function fitScale(img: { w: number; h: number }, box: { w: number; h: number }): number {
  if (!img.w || !img.h || !box.w || !box.h) return 1
  return Math.min(1, box.w / img.w, box.h / img.h)
}

/** `view` zoomed by `factor` around `point` (offset from the view's centre), so that spot stays put. */
export function zoomAround(
  view: ZoomView,
  factor: number,
  point: { x: number; y: number }
): ZoomView {
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, view.scale * factor))
  const k = scale / view.scale
  return { scale, x: point.x - (point.x - view.x) * k, y: point.y - (point.y - view.y) * k }
}

/** "85%": the zoom as people read it. */
export function zoomLabel(scale: number): string {
  return `${Math.round(scale * 100)}%`
}
