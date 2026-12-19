import type { ArtifactFrame } from '@shared/models'
import type { Rect, Tool } from '../types'

/**
 * The board's pointer: a magnifier while Z is held (zooming out with ⌥ too), a hand while
 * moving around, a crosshair for tools that place things.
 */
export function boardCursor(tool: Tool, space: boolean, zoomHeld = false, zoomOut = false): string {
  if (zoomHeld) return zoomOut ? 'zoom-out' : 'zoom-in'
  if (space || tool === 'hand') return 'grab'
  if (tool === 'note' || tool === 'frame' || tool === 'draw') return 'crosshair'
  return 'default'
}

/**
 * Which selection bar shows: one frame's, several frames', or none (while frames are dragged
 * or a selection box is drawn).
 */
export function selectionBar(
  selected: ArtifactFrame | null,
  many: ArtifactFrame[],
  moving: Record<string, unknown>,
  box: Rect | null
): 'one' | 'many' | null {
  if (box) return null
  if (many.length > 1) return many.some((f) => moving[f.id]) ? null : 'many'
  if (selected && !moving[selected.id]) return 'one'
  return null
}
