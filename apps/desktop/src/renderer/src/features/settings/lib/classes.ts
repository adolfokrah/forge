// The Settings pages' shared looks from the design (frames settings-*: .rows, .srow, .tbl,
// .tr2, .sh2, .hint2), so every page's boxes, rows and tables match.

/** A bordered box of rows (`.rows`). */
export const ROWS =
  'gap-0 overflow-hidden rounded-[12px] border border-line bg-ink-2 [&>[data-slot=item]+[data-slot=item]]:border-t-line'

/** One row in a box: text at the left, its control at the right (`.srow`). */
export const ROW =
  'flex-nowrap gap-5 rounded-none border-0 border-t border-transparent px-4 py-[13px] first:border-t-0'

/** A row's name. */
export const ROW_TITLE = 'text-[14px] leading-[1.6] font-medium text-paper'

/** The line under a row's name. */
export const ROW_DESC =
  'line-clamp-none max-w-[52ch] text-[13px] leading-[1.45] text-pretty text-text-faint'

/** A table's bordered box (`.tbl`). */
export const TABLE_BOX = 'overflow-hidden rounded-[12px] border border-line bg-ink-2'

/** A table's header row (`.th3`). */
export const HEAD_ROW = 'border-0 bg-ink hover:bg-ink'

/** A header cell. */
export const HEAD_CELL =
  'h-auto px-[6px] py-2 text-[12px] font-normal text-text-faint first:pl-4 last:pr-4 last:text-right'

/** A body row (`.tr2`). */
export const BODY_ROW = 'border-0 border-t border-line hover:bg-transparent'

/** A body cell. */
export const CELL =
  'px-[6px] py-[11px] text-[13.5px] leading-[1.6] whitespace-normal text-paper first:pl-4 last:pr-4 last:text-right'

/** A cell's bold name (`.tr2 b`). */
export const CELL_NAME = 'flex items-center gap-2 text-[14px] font-medium'

/** The small line under a cell's name (`.tr2 small`). */
export const CELL_NOTE = 'block text-[12.5px] text-text-faint'

/** The quiet text links at a row's end: "Open ↗", "Show in folder" (`.mut`). */
export const ROW_LINK =
  'h-auto p-0 text-[13px] font-normal text-text-faint hover:bg-transparent hover:text-paper has-[>svg]:px-0'

/** The dashed "＋ Add …" row under a list (`.addrow`). */
export const ADD_ROW =
  'h-auto w-full justify-start rounded-[12px] border-dashed px-[14px] py-[10px] text-[13.5px] font-normal text-text-muted hover:text-paper'

/** A text field on the design's pages (`.inp2`). */
export const FIELD_INPUT =
  'h-[34px] rounded-[8px] border-line bg-ink px-3 text-[13.5px] text-paper shadow-none placeholder:text-text-faint md:text-[13.5px] dark:bg-ink'

/** The design's switch (`.tog`): 34×20, a grey thumb on ink when off, an ink thumb on paper when on. */
export const SWITCH =
  'h-5! w-[34px]! border-line px-px shadow-none data-[state=checked]:border-transparent data-[state=checked]:bg-paper data-[state=unchecked]:bg-ink-3 dark:data-[state=unchecked]:bg-ink-3 *:data-[slot=switch-thumb]:size-[14px]! *:data-[slot=switch-thumb]:data-[state=checked]:translate-x-4! *:data-[slot=switch-thumb]:data-[state=checked]:bg-ink *:data-[slot=switch-thumb]:data-[state=unchecked]:bg-text-faint'

/** The design's segmented choice (`.segx`). */
export const SEGMENTS = 'shrink-0 gap-[2px] rounded-[9px] border border-line bg-ink p-[3px]'

/** One choice in it. */
export const SEGMENT =
  'h-auto min-w-0 rounded-[6px] px-[10px] py-1 text-[13px] leading-[1.6] font-normal text-text-muted hover:bg-transparent hover:text-paper data-[state=on]:bg-ink-3 data-[state=on]:text-paper'

/** An item in the Settings nav (`.sn`). */
export const NAV_ITEM =
  'h-auto gap-[10px] rounded-[7px] px-[10px] py-[6px] text-[14px] leading-[1.6] text-text-muted hover:bg-ink-2 hover:text-paper active:bg-ink-2 active:text-paper data-[active=true]:bg-ink-3 data-[active=true]:font-normal data-[active=true]:text-paper [&>svg]:size-[15px] [&>svg]:text-text-faint data-[active=true]:[&>svg]:text-paper'

/** A group's name in the Settings nav (`.snav h6`); the project's tile shrinks to 13px. */
export const NAV_GROUP =
  'h-auto gap-[6px] rounded-none px-[10px] pt-[14px] pb-[6px] text-[12px] leading-normal font-medium text-text-faint [&>i]:size-[13px] [&>i]:rounded-[3px] [&>i]:text-[8.5px]'

/** A label over a field in an editor (`.ske label`). */
export const FIELD_LABEL =
  'mt-[10px] mb-[6px] text-[12.5px] leading-[1.6] font-normal text-text-muted'

/** The quiet small buttons on a card: "Sign out", "Remove key" (`.ghost2`). */
export const QUIET_BUTTON = 'h-auto px-[10px] py-[5px] text-[13px] font-normal text-text-faint'

/** A number cell, right-aligned with even digits (`.tr2 .r`). */
export const NUM_CELL = 'text-right tabular-nums'

/** A header cell's text aligned right, over a number column. */
export const HEAD_RIGHT = 'block text-right'

/** The design's four-column table (`.tr2`: 1.7fr 1fr 1.2fr 0.7fr). */
export const FOUR_COLUMNS = ['37%', '21.7%', '26.1%', '15.2%']
