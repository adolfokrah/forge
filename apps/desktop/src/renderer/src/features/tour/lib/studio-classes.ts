// The Motion editor's colours and pieces, sampled from the real editor so the tour's copy
// of it matches.

/** A panel (Compositions, Preview, Timeline): on ink-2, with its tab strip on ink. */
export const STUDIO_PANEL = 'flex min-h-0 flex-col overflow-hidden rounded-[6px] bg-ink-2'

/** A panel's tab strip, and its active tab. */
export const STUDIO_TABS =
  'flex h-8 shrink-0 items-end gap-3 bg-ink px-2 text-[12.5px] text-text-muted'
export const STUDIO_TAB_ON =
  'flex h-7 items-center gap-1.5 rounded-t-[6px] bg-ink-2 px-2 font-medium text-paper'

/** The selected row or tool: a blue tint. */
export const STUDIO_SELECTED = 'bg-[#141a29]'
export const STUDIO_TOOL_ON = 'bg-[#162035] text-[#5b8def]'

/** The timeline's track: a warm lane with blue-grey clips. */
export const STUDIO_LANE = 'bg-[#2a2724]'
export const STUDIO_TRACK_HEAD = 'bg-[#25221f]'
export const STUDIO_CLIP = 'bg-[#1c2028]'
export const STUDIO_CLIP_HEAD = 'bg-[#0c0c0e]'
export const STUDIO_KEYFRAME = 'bg-[#5e5c5c]'
export const STUDIO_SCRUB = 'bg-[#2a2a30]'
