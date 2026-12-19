import type { CSSProperties } from 'react'
import type { ArtifactFrame } from '@shared/models'
import { isStyleFrame } from './frames'

/** What kind of frame it is, for how it's drawn. */
export type FrameKind = 'page' | 'phone' | 'component' | 'style'

/** A frame's kind: a component sheet, the Site style frame, a phone, or a page. */
export function frameKind(f: ArtifactFrame): FrameKind {
  if (f.id.startsWith('cmp-')) return 'component'
  if (isStyleFrame(f)) return 'style'
  return f.size === 'phone' ? 'phone' : 'page'
}

/**
 * A frame's edge on the board, square, in board pixels (k = 1 / zoom, so lines keep their width on
 * screen). Pages and phones: a line, and the accent blue edge when selected, hugging the frame
 * like a design tool's (no device edge: the frame is the screen). Component sheets: a dashed purple outline. The Site style
 * frame: a purple one.
 */
export function frameOutline(kind: FrameKind, selected: boolean, k: number): CSSProperties {
  if (kind === 'component')
    return {
      outline: `${(selected ? 2 : 1.5) * k}px dashed var(--component)`,
      boxShadow: selected
        ? `0 0 0 ${4 * k}px color-mix(in srgb, var(--component) 18%, transparent)`
        : undefined
    }
  if (kind === 'style')
    return {
      outline: `${2 * k}px solid var(--component)`,
      outlineOffset: selected ? 2 * k : 0
    }
  return {
    outline: selected ? `${1.5 * k}px solid var(--brand)` : `${k}px solid var(--line)`,
    outlineOffset: 0
  }
}
