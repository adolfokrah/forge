import type { ArtifactFrame } from '@shared/models'

/** The widths the selection bar's size menu sets a frame to. */
export const FRAME_WIDTHS = [
  { label: 'Desktop', w: 1280 },
  { label: 'Tablet', w: 768 },
  { label: 'Phone', w: 390 }
] as const

/** The size menu's label for a frame: its width's name, or the width itself. */
export function widthLabel(f: Pick<ArtifactFrame, 'w' | 'size'>): string {
  if (f.size === 'section' && f.w === 1280) return 'Section'
  return FRAME_WIDTHS.find((x) => x.w === f.w)?.label ?? `${Math.round(f.w)}px`
}
