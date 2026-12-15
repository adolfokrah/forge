import type { ArtifactFrame } from '@shared/models'

// What the board draws on top of its frames: group labels and note numbers.

/** A label over a group of frames, at the group's top-left corner (board pixels). */
export interface GroupLabel {
  group: string
  x: number
  y: number
}

/**
 * One label per group, over its top-left frame. A group of one frame named like the group
 * says nothing new, so it gets none.
 */
export function groupLabels(frames: ArtifactFrame[]): GroupLabel[] {
  const by = new Map<string, ArtifactFrame[]>()
  for (const f of frames) {
    if (!f.group.trim()) continue
    by.set(f.group, [...(by.get(f.group) ?? []), f])
  }
  return [...by.entries()]
    .filter(([group, list]) => list.length > 1 || list[0].name !== group)
    .map(([group, list]) => ({
      group,
      x: Math.min(...list.map((f) => f.x)),
      y: Math.min(...list.map((f) => f.y))
    }))
}

/** Every note on the page numbered 1, 2, 3…, frame by frame, in the order they were pinned. */
export function noteNumbers(frames: ArtifactFrame[]): Record<string, number> {
  const out: Record<string, number> = {}
  let n = 0
  for (const f of frames) for (const note of f.notes) out[note.id] = ++n
  return out
}
