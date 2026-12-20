// Class lists shared by the pane's tab row pieces (frames split-*: .tabs, .bt-add).

/** The quiet 28px icon buttons in the tab row: "+", Show chat, the logs toggle. */
export const ROW_ICON_BUTTON =
  'size-7 rounded-[7px] text-text-faint hover:bg-ink-3 hover:text-paper [&_svg:not([class*=size-])]:size-[15px]'

/** The content well every tab's view sits in: the rest of the panel, under its tab row (the row's own line separates them). */
export const WELL = 'flex min-h-0 flex-1 flex-col overflow-hidden bg-ink'

/** The chat and the panel: cards floating on the window, a gap apart (see SASH). */
export const CARD = 'panel-card h-full overflow-hidden rounded-xl border border-line bg-ink-2'

/**
 * The chat | panel drag handle: the 8px gap between the two cards, showing a short brand
 * line while hovered or dragged.
 */
export const SASH =
  'panel-sash mx-0 w-2 before:bg-transparent after:inset-x-[3px] after:inset-y-3 after:rounded-full after:bg-transparent after:transition-colors hover:after:bg-brand focus-visible:after:bg-brand data-[separator=active]:after:bg-brand'
