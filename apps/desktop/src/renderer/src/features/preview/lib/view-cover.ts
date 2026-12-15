import type { FrameRect } from '@shared/ipc-types'

// The preview is a native browser view drawn over Forge's page, so Forge's own menus,
// popovers, tooltips and dialogs would sit under it. While one overlaps it, the preview
// shows a still picture of itself instead (usePreviewView).

/** Forge's floating UI: anything matching this that overlaps the preview covers it. */
export const COVER_SELECTOR = [
  '[role="dialog"]',
  '[role="menu"]',
  '[role="listbox"]',
  '[role="tooltip"]',
  '[data-slot="dialog-overlay"]',
  '[data-slot="alert-dialog-overlay"]',
  '[data-slot="sheet-overlay"]',
  '[data-slot="popover-content"]',
  '[data-slot="tooltip-content"]',
  '[data-slot="dropdown-menu-content"]',
  '[data-slot="context-menu-content"]',
  '[data-slot="select-content"]'
].join(', ')

/** Whether two boxes share any area. */
export function overlaps(a: FrameRect, b: FrameRect): boolean {
  return (
    a.width > 0 &&
    a.height > 0 &&
    b.width > 0 &&
    b.height > 0 &&
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  )
}

/** Whether any of Forge's floating boxes overlaps the preview's box. */
export function covered(view: FrameRect, floating: FrameRect[]): boolean {
  return floating.some((f) => overlaps(view, f))
}

/** Two boxes the same, give or take half a pixel (skips needless updates). */
export function sameRect(a: FrameRect | null, b: FrameRect | null): boolean {
  if (!a || !b) return a === b
  return (
    Math.abs(a.x - b.x) < 0.5 &&
    Math.abs(a.y - b.y) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  )
}
