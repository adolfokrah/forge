// Pure timing helpers for the tour's demo clips: where the camera and cursor are at a
// moment, how much of a line is typed, and whether a click is showing.

/** A value the clip should reach at `at` seconds. */
export interface Key {
  at: number
  value: number[]
}

/** A point on the stage, in the pretend window's own pixels. */
export interface Point {
  x: number
  y: number
}

/** Something to aim at: a named part of the window (`data-tour`), or a fixed point. */
export type Target = string | Point

/** The cursor goes to `to` by `at` seconds. */
export interface MoveKey {
  at: number
  to: Target
}

/** The camera looks at `to` (null: the whole window) zoomed in `zoom` times, by `at`. */
export interface CameraKey {
  at: number
  to: Target | null
  zoom: number
}

/** A named part of a clip, listed beside it ("Watch it build"). */
export interface Chapter {
  at: number
  label: string
}

/** A clip's script: camera moves, cursor moves, clicks and chapters. */
export interface SceneScript {
  camera: CameraKey[]
  cursor: MoveKey[]
  clicks: number[]
  chapters: Chapter[]
  /** When the AI is working or streaming: the camera shows the whole window then. */
  streaming: [number, number][]
  /** How long the script is (seconds); the tour's clips are CLIP_SECONDS long. */
  length?: number
  /** How much slower than its script it plays; the tour's clips use PACE. */
  pace?: number
  /** It ends on its last frame instead of fading out (a recording that doesn't loop). */
  holdEnd?: boolean
}

/** How far the camera is zoomed in at `t`, from its keys alone (1: the whole window). */
export function zoomAt(camera: CameraKey[], t: number): number {
  return valueAt(
    camera.map((k) => ({ at: k.at, value: [k.to === null ? 1 : k.zoom] })),
    t
  )[0]
}

/** The camera as a transform from the stage's top-left corner. */
export interface CameraTransform {
  tx: number
  ty: number
  scale: number
}

/** Slow in, slow out: how screen recordings with zoom move. */
export function easeInOut(p: number): number {
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
}

/** The value at time `t`: holds before the first key and after the last, eased between. */
export function valueAt(keys: Key[], t: number): number[] {
  if (keys.length === 0) return []
  if (t <= keys[0].at) return keys[0].value
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]
    const b = keys[i]
    if (t > b.at) continue
    const span = b.at - a.at
    const p = span > 0 ? easeInOut((t - a.at) / span) : 1
    return a.value.map((v, j) => v + (b.value[j] - v) * p)
  }
  return keys[keys.length - 1].value
}

/** Where a target is: its measured centre, or the point itself. Null when not on screen. */
export function pointOf(target: Target, anchors: Record<string, Point>): Point | null {
  return typeof target === 'string' ? (anchors[target] ?? null) : target
}

/** Cursor keys as points. A target that isn't on screen keeps the cursor where it was. */
export function resolveMoves(keys: MoveKey[], anchors: Record<string, Point>, start: Point): Key[] {
  let last = start
  return keys.map((k) => {
    last = pointOf(k.to, anchors) ?? last
    return { at: k.at, value: [last.x, last.y] }
  })
}

/** Camera keys as [x, y, zoom]. Null looks at the whole window from its centre. */
export function resolveCamera(
  keys: CameraKey[],
  anchors: Record<string, Point>,
  centre: Point
): Key[] {
  let last = centre
  return keys.map((k) => {
    last = k.to === null ? centre : (pointOf(k.to, anchors) ?? last)
    return { at: k.at, value: [last.x, last.y, k.to === null ? 1 : k.zoom] }
  })
}

/** How much of `text` is typed at `t`, typing evenly from `start` to `end` seconds. */
export function typedAt(text: string, start: number, end: number, t: number): string {
  if (t <= start) return ''
  if (t >= end) return text
  return text.slice(0, Math.round(((t - start) / (end - start)) * text.length))
}

/** A reply streaming in from `at`, about `perSecond` characters a second. Null before `at`. */
export function streamAt(text: string, at: number, t: number, perSecond = 70): string | null {
  if (t < at) return null
  return typedAt(text, at, at + text.length / perSecond, t)
}

/** True for a short moment after any of the clicks, while the click ring shows. */
export function isClicking(clicks: number[], t: number, length = 0.4): boolean {
  return clicks.some((c) => t >= c && t < c + length)
}

/**
 * Turns a camera into a transform for a `width` x `height` stage: the point it looks at
 * goes to the middle, but the view never slides past the stage's edges.
 */
export function cameraTransform(
  cam: { x: number; y: number; scale: number },
  width: number,
  height: number
): CameraTransform {
  const scale = Math.max(1, cam.scale)
  const clamp = (v: number, min: number): number => Math.min(0, Math.max(min, v))
  return {
    tx: clamp(width / 2 - cam.x * scale, width - width * scale),
    ty: clamp(height / 2 - cam.y * scale, height - height * scale),
    scale
  }
}

/**
 * Moves the camera just enough that `cursor` is in view (at least `margin` pixels inside
 * the edge), so the pointer never leaves the frame while zoomed in.
 */
export function keepInView(
  cam: { x: number; y: number; scale: number },
  cursor: Point,
  width: number,
  height: number,
  margin = 60
): { x: number; y: number; scale: number } {
  const scale = Math.max(1, cam.scale)
  const follow = (centre: number, at: number, half: number): number => {
    const room = Math.max(0, half - margin)
    if (at < centre - room) return at + room
    if (at > centre + room) return at - room
    return centre
  }
  return {
    x: follow(cam.x, cursor.x, width / scale / 2),
    y: follow(cam.y, cursor.y, height / scale / 2),
    scale
  }
}

/** Fades the clip in at the start and out at the end, so the loop has no hard cut. */
export function loopOpacity(t: number, duration: number, fade = 0.5): number {
  if (t < fade) return t / fade
  if (t > duration - fade) return Math.max(0, (duration - t) / fade)
  return 1
}

/** The chapter playing at `t` (the last one that has started). */
export function chapterAt(chapters: Chapter[], t: number): number {
  let current = 0
  chapters.forEach((c, i) => {
    if (t >= c.at) current = i
  })
  return current
}
