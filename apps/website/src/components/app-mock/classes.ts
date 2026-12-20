/**
 * Class lists for the homepage's Forge window, copied from the desktop app's own
 * (sidebar rows, the chat box's buttons, pane cards and menus) with its colours as --am-*.
 */

/** A rounded card floating on the window, a gap apart from the next (the app's default panels). */
export const CARD = 'h-full overflow-hidden rounded-xl border border-(--am-edge) bg-(--am-ink-2)'

export const ROW =
  'flex w-full items-center gap-[9px] overflow-hidden rounded-[7px] px-[9px] py-[7px] text-left text-[14px] leading-[1.4] text-(--am-muted) hover:bg-(--am-hover) hover:text-(--am-paper) [&>svg]:size-[15px] [&>svg]:shrink-0'

export const ROW_ON = 'bg-(--am-ink-3) text-(--am-paper) hover:bg-(--am-ink-3)'

export const TOP_BUTTON = 'grid size-[26px] place-items-center rounded-md text-(--am-faint) [&_svg]:size-[15px]'

export const SELECT =
  'inline-flex h-7 items-center gap-[6px] rounded-[8px] px-[8px] text-[13.5px] whitespace-nowrap text-(--am-muted) hover:bg-(--am-ink-3) hover:text-(--am-paper)'

export const SELECT_ICON =
  'grid size-7 shrink-0 place-items-center rounded-[8px] text-(--am-muted) hover:bg-(--am-ink-3) hover:text-(--am-paper) [&_svg]:size-[15px]'

export const ICON_BUTTON =
  'grid size-7 shrink-0 place-items-center rounded-[7px] text-(--am-faint) hover:bg-(--am-ink-3) hover:text-(--am-paper) [&_svg]:size-[15px]'

export const MENU =
  'absolute z-20 rounded-xl border border-(--am-line) bg-(--am-card) p-1.5 text-(--am-paper) shadow-[0_10px_30px_-10px_#000]'

export const MENU_OPTION =
  'flex w-full items-start gap-[10px] rounded-[7px] px-[8px] py-[7px] text-left text-[14px] hover:bg-(--am-ink-3)'

export const MENU_LABEL = 'px-[8px] pt-[8px] pb-[4px] text-[12px] font-medium text-(--am-faint)'

/** Save (outline) and Publish (solid) in the pane's tab row. */
export const PANE_BUTTON =
  'inline-flex h-7 items-center gap-[6px] rounded-[8px] px-[10px] text-[13.5px] whitespace-nowrap [&_svg]:size-[14px]'
export const PANE_OUTLINE = 'border border-(--am-line-strong) font-normal hover:bg-(--am-ink-3)'
export const PANE_SOLID = 'bg-(--am-paper) font-medium text-(--am-ink) hover:bg-white/90'
