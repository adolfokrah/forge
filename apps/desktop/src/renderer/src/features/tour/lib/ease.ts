// Easing for the motion graphics the clips draw from their own clock (nothing animates by
// itself, so a recording is the same every time).

/** `v` kept between 0 and 1. */
export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}

/** How far through `[from, from + length]` time `t` is, 0 to 1. */
export function phase(t: number, from: number, length: number): number {
  return clamp01((t - from) / length)
}

/** Fast, then settling: for things that slide or push in. */
export function easeOutExpo(p: number): number {
  return p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)
}

/** Past the mark, then back: for stickers and tags that pop. */
export function easeOutBack(p: number): number {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2)
}

/** Slow, fast, slow: for wipes. */
export function easeInOutCubic(p: number): number {
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
}
