// The board's looks from the design (frames split-artifacts-tab and split-artifacts-notes),
// shared so every floating bar, menu button and panel on the board matches.

/** A bar floating over the board: the selection bar, Undo, hints (frames: .seltool). */
export const FLOAT_BAR =
  'absolute z-30 flex items-center gap-0.5 whitespace-nowrap rounded-[12px] border border-line bg-ink-2 py-1 pr-1 pl-3 text-[13.5px] text-paper shadow-[0_16px_40px_-16px_var(--shade)]'

/** A text action in a floating bar (frames: .seltool .sa). */
export const BAR_ACTION =
  'h-8 gap-1.5 rounded-[8px] px-2.5 text-[13.5px] font-normal text-text-muted hover:bg-ink-3 hover:text-paper aria-expanded:bg-ink-3 aria-expanded:text-paper [&_svg]:size-4'

/** The small primary button at a bar's end (frames: "Build this"). */
export const BAR_PRIMARY =
  'ml-0.5 h-8 gap-1.5 rounded-[8px] bg-ink-3 px-2.5 text-[13.5px] font-medium text-paper hover:bg-line [&_svg]:size-4'

/** The 1×16 divider between a bar's parts (frames: .sd). */
export const BAR_DIVIDER = 'mx-1 data-[orientation=vertical]:h-[18px] bg-line'

/** A button floating at the board's top edge (frames: the page picker's .bpb). */
export const TOP_BUTTON =
  'h-8 gap-2 rounded-[9px] border border-line bg-ink-2 px-[10px] text-[13.5px] font-normal text-paper shadow-[0_10px_30px_-14px_var(--shade)] hover:bg-ink-3 aria-expanded:bg-ink-3 [&_svg]:text-text-muted'

/** A card floating over the board: the Images and Components panels, the note popover. */
export const FLOAT_CARD =
  'rounded-[12px] border border-line bg-ink-2 text-paper shadow-[0_24px_60px_-16px_var(--shade)]'

/** A panel down the board's right side: the versions list, the inspector (frames: .vsheet). */
export const SIDE_PANEL =
  'absolute top-0 right-0 bottom-0 z-[35] flex flex-col overflow-y-auto border-l border-line bg-ink-2 text-paper'

/** A small heading inside a panel. */
export const PANEL_LABEL = 'px-0.5 pt-2 pb-1 text-[12px] font-medium text-text-faint'

/** Small print inside a panel. */
export const PANEL_NOTE = 'text-[12.5px] leading-[1.5] text-text-faint'

/** A text field in a panel (frames: .nta, .bpf). */
export const FIELD =
  'h-[30px] rounded-[7px] border-line bg-ink px-[9px] text-[13px] text-paper shadow-none placeholder:text-text-faint focus-visible:border-text-faint focus-visible:ring-0 dark:bg-ink md:text-[13px]'

/** Where each of a selected frame's resize handles sits (--k is 1 / zoom). */
export const EDGE_HANDLE: Record<string, string> = {
  l: 'top-0 bottom-0 left-[calc(-5px*var(--k))] w-[calc(10px*var(--k))] cursor-ew-resize',
  r: 'top-0 bottom-0 right-[calc(-5px*var(--k))] w-[calc(10px*var(--k))] cursor-ew-resize',
  t: 'left-0 right-0 top-[calc(-5px*var(--k))] h-[calc(10px*var(--k))] cursor-ns-resize',
  b: 'left-0 right-0 bottom-[calc(-5px*var(--k))] h-[calc(10px*var(--k))] cursor-ns-resize',
  lt: 'left-[calc(-4.5px*var(--k))] top-[calc(-4.5px*var(--k))] cursor-nwse-resize',
  rb: 'right-[calc(-4.5px*var(--k))] bottom-[calc(-4.5px*var(--k))] cursor-nwse-resize',
  rt: 'right-[calc(-4.5px*var(--k))] top-[calc(-4.5px*var(--k))] cursor-nesw-resize',
  lb: 'left-[calc(-4.5px*var(--k))] bottom-[calc(-4.5px*var(--k))] cursor-nesw-resize'
}

/** A resize handle at a corner: a small paper square. */
export const CORNER_HANDLE =
  'z-[7] size-[calc(9px*var(--k))] border-[calc(1.5px*var(--k))] border-ink bg-paper'

/** A dock button: 32px, light icon; the tool in use turns the accent blue, with no fill. */
export const DOCK_BUTTON =
  'size-8 min-w-0 rounded-[8px] p-0 text-text-muted hover:bg-ink-3 hover:text-paper data-[state=on]:bg-brand/15 data-[state=on]:text-brand data-[state=on]:hover:bg-brand/20 data-[state=on]:[&_svg]:fill-current data-[state=on]:[&_svg]:stroke-ink-2 aria-pressed:bg-brand/15 aria-pressed:text-brand aria-pressed:[&_svg]:fill-current aria-pressed:[&_svg]:stroke-ink-2 focus-visible:ring-0 focus-visible:border-transparent [&_svg]:size-[17px]'

/** The tool strips on the board and over the preview (dock, annotate): one dark rounded strip. */
export const TOOL_BAR =
  'flex items-center gap-0.5 rounded-[12px] border border-line bg-ink-2 p-1 shadow-[0_16px_40px_-16px_var(--shade)]'

/** The bar's main action (Ask the AI): a grey pill with an icon and a label. */
export const FLOAT_ACTION =
  'ml-1 h-8 gap-1.5 rounded-[8px] bg-ink-3 px-2.5 text-[13.5px] font-medium text-paper hover:bg-line [&_svg]:size-4'

/** The dock's zoom controls (frames: .zm). */
export const DOCK_ZOOM =
  'h-8 rounded-[8px] px-1.5 text-[13px] font-normal tabular-nums text-text-muted hover:bg-ink-3 hover:text-paper'

/** A select in a panel, the size of FIELD. */
export const SELECT = 'h-[30px]! w-full rounded-[7px] bg-ink px-[9px] text-[13px]'
