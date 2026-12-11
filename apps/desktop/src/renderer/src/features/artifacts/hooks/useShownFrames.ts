import type { ArtifactFrame } from '@shared/models'
import type { Sizing } from '../types'

/** The page's frames as drawn now (fitted to their page, dragged, resized), and which are selected. */
export function useShownFrames({
  frames,
  heights,
  moving,
  sizing,
  sel,
  selIds
}: {
  frames: ArtifactFrame[]
  heights: Record<string, number>
  moving: Record<string, { x: number; y: number }>
  sizing: Sizing | null
  sel: string | null
  selIds: string[]
}): { shown: ArtifactFrame[]; selected: ArtifactFrame | null; many: ArtifactFrame[] } {
  const at = (f: ArtifactFrame): ArtifactFrame => ({
    ...f,
    // A frame sized by hand keeps its height; others fit their page.
    ...(heights[f.id] && !f.fixed ? { h: heights[f.id] } : {}),
    ...moving[f.id],
    ...(sizing?.id === f.id ? { x: sizing.x, y: sizing.y, w: sizing.w, h: sizing.h } : {})
  })
  const shown = frames.map(at)
  const selected = shown.find((f) => f.id === sel) ?? null
  const many = shown.filter((f) => selIds.includes(f.id))
  return { shown, selected, many }
}
