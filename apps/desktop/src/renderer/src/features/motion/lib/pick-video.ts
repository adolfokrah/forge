import type { MotionVideo } from '@shared/models'

/**
 * Which video Motion shows: a video that just appeared (the AI made it) wins, then the one
 * the person picked if it's still there, then the most recently changed.
 */
export function pickVideo({
  videos,
  selected,
  known
}: {
  videos: MotionVideo[]
  selected: string | null | undefined
  /** The videos seen before this list, or null on the first list. */
  known: Set<string> | null
}): string | null {
  if (known) {
    const fresh = videos.find((v) => !known.has(v.id))
    if (fresh) return fresh.id
  }
  if (selected && videos.some((v) => v.id === selected)) return selected
  return videos[0]?.id ?? null
}
