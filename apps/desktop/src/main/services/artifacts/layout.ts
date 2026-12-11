import type { ArtifactFrame, ArtifactSize } from '@shared/models'
import type { Board, Box, Positions } from './types'

// Where frames go on the board. Pure: no files.

/** Space between frames, and between groups. */
export const GAP = 120
export const GROUP_GAP = 260

/**
 * The free spot nearest to `want` for a w×h frame: where it is if nothing's there,
 * otherwise just beside or below whatever is in the way. Exported for tests.
 */
export function freeSpot(
  placed: Box[],
  w: number,
  h: number,
  want: { x: number; y: number }
): { x: number; y: number } {
  const clear = (x: number, y: number): boolean =>
    placed.every(
      (f) =>
        x + w + GAP / 2 <= f.x ||
        x >= f.x + f.w + GAP / 2 ||
        y + h + GAP / 2 <= f.y ||
        y >= f.y + f.h + GAP / 2
    )
  if (clear(want.x, want.y)) return { x: Math.round(want.x), y: Math.round(want.y) }
  const options: { x: number; y: number }[] = []
  for (const f of placed)
    options.push(
      { x: f.x + f.w + GAP, y: want.y },
      { x: want.x, y: f.y + f.h + GAP },
      { x: f.x - w - GAP, y: want.y },
      { x: f.x + f.w + GAP, y: f.y },
      { x: f.x, y: f.y + f.h + GAP }
    )
  const free = options.filter((o) => clear(o.x, o.y))
  free.sort(
    (a, b) => Math.hypot(a.x - want.x, a.y - want.y) - Math.hypot(b.x - want.x, b.y - want.y)
  )
  const best = free[0] ?? { x: want.x, y: Math.max(...placed.map((f) => f.y + f.h)) + GROUP_GAP }
  return { x: Math.round(best.x), y: Math.round(best.y) }
}

/**
 * Where a frame the AI made goes: beside the others in its group, or near where the
 * person is looking (`near`, the board's centre) for a new group; always in free space.
 * Exported for tests.
 */
export function place(
  placed: (Box & Pick<ArtifactFrame, 'group'>)[],
  group: string,
  size: { w: number; h: number },
  near?: { x: number; y: number }
): { x: number; y: number } {
  const same = placed.filter((f) => f.group === group)
  const want = same.length
    ? { x: Math.max(...same.map((f) => f.x + f.w)) + GAP, y: Math.min(...same.map((f) => f.y)) }
    : near
      ? { x: near.x - size.w / 2, y: near.y - size.h / 2 }
      : placed.length
        ? { x: 0, y: Math.max(...placed.map((f) => f.y + f.h)) + GROUP_GAP }
        : { x: 0, y: 0 }
  return freeSpot(placed, size.w, size.h, want)
}

/** Sizes in a row: the big ones first, phones last. */
const SIZE_ORDER: ArtifactSize[] = ['desktop', 'section', 'tablet', 'phone']

/**
 * A tidy layout for one page: a row per group, in the order the groups sit now (top to
 * bottom, then left to right); in each row, desktop and sections first, then tablet,
 * then phone, each keeping its current order. Exported for tests.
 */
export function tidyLayout(
  frames: (Box & Pick<ArtifactFrame, 'id' | 'group' | 'size'>)[]
): Positions {
  const groups = new Map<string, typeof frames>()
  const byPlace = [...frames].sort((a, b) => a.y - b.y || a.x - b.x)
  for (const f of byPlace) groups.set(f.group, [...(groups.get(f.group) ?? []), f])
  const out: Positions = {}
  let y = 0
  for (const row of groups.values()) {
    row.sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size) || a.x - b.x)
    let x = 0
    for (const f of row) {
      out[f.id] = { x, y }
      x += f.w + GAP
    }
    y += Math.max(...row.map((f) => f.h)) + GROUP_GAP
  }
  return out
}

/** Sets frames' places; returns where they were (for Undo). Only frames on the board. */
export function applyPositions(board: Board, positions: Positions): Positions {
  const before: Positions = {}
  for (const [id, p] of Object.entries(positions)) {
    const at = board[id]
    if (!at || !Number.isFinite(p?.x) || !Number.isFinite(p?.y)) continue
    before[id] = { x: at.x, y: at.y }
    at.x = Math.round(p.x)
    at.y = Math.round(p.y)
  }
  return before
}

/** Component sheets fill rows of three, in the order they're made. Exported for tests. */
export function sheetSpot(placed: Box[], size: { w: number; h: number }): { x: number; y: number } {
  const n = placed.length
  const col = n % 3
  const above = placed.filter((_, i) => i < n - col)
  const y = above.length ? Math.max(...above.map((f) => f.y + f.h)) + GAP : 0
  return freeSpot(placed, size.w, size.h, {
    x: col * (size.w + GAP),
    y: col ? placed[n - col].y : y
  })
}
