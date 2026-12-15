// Class lists shared by the pane's tab row pieces (frames split-*: .tabs, .bt-add).

/** The quiet 28px icon buttons in the tab row: "+", Show chat, the logs toggle. */
export const ROW_ICON_BUTTON =
  'size-7 rounded-[7px] text-text-faint hover:bg-ink-3 hover:text-paper [&_svg:not([class*=size-])]:size-[15px]'

/** The content well every tab's view sits in (frames: .view): inset, rounded, on ink. */
export const WELL =
  'mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-line bg-ink'

/**
 * The chat | pane drag handle: a 1px line at rest (the pane's left border), a 9px grab
 * area, and a brand line while hovered or dragged.
 */
export const SASH =
  '-mx-[4px] w-[9px] before:left-[4px] before:bg-line after:inset-y-0 after:left-[3px] after:right-[3px] after:bg-transparent after:transition-colors hover:after:bg-brand focus-visible:after:bg-brand data-[separator=active]:after:bg-brand'
