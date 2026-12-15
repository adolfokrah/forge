// Class lists for the preview's address bar (frames split-browser: .url).

/** The address field (frames: .url .field): 28px, ink, a line border. */
export const ADDRESS_FIELD =
  'flex h-7 min-w-0 flex-1 items-center gap-2 rounded-[7px] border border-line bg-ink px-[10px] text-[14px] text-text-muted'

/** The back, forward and reload buttons: quiet glyphs. */
export const NAV_BUTTON =
  'size-6 rounded-[6px] text-text-faint hover:bg-ink-3 hover:text-paper [&_svg:not([class*=size-])]:size-[14px]'

/** A tool on Annotate's floating toolbar (frames: .at): 30px, on = paper. */
export const ANNOTATE_TOOL =
  'size-8 min-w-0 rounded-[8px] px-0 text-text-muted hover:bg-ink-3 hover:text-paper data-[spacing=0]:first:rounded-[8px] data-[spacing=0]:last:rounded-[8px] data-[state=on]:bg-brand/15 data-[state=on]:text-brand data-[state=on]:hover:bg-brand/20 data-[state=on]:[&_svg]:fill-current data-[state=on]:[&_svg]:stroke-ink-2 focus-visible:ring-0 focus-visible:border-transparent [&_svg:not([class*=size-])]:size-[17px]'
