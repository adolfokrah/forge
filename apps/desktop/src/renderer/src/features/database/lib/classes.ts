// Class lists for the Neon page's data views (frames split-neon*: .dbv, .dbs, .dbh, .gr,
// .pager), shared by Database, Storage and Accounts.

/** The left column: tables or buckets. */
export const SIDE =
  'flex w-[180px] flex-none flex-col gap-[2px] border-r border-line bg-ink-2 px-2 py-[10px]'

/** The left column's label ("Tables", "Buckets"). */
export const SIDE_LABEL = 'px-2 pt-[2px] pb-2 text-[12px] font-medium text-text-faint'

/** A table or bucket in the left column (on = picked). */
export const SIDE_ROW =
  "h-auto w-full justify-start gap-2 rounded-[6px] px-2 py-[6px] font-mono text-[13px] leading-[1.6] font-normal text-text-muted hover:bg-ink-3 hover:text-paper data-[on=true]:bg-ink-3 data-[on=true]:text-paper [&_svg:not([class*='size-'])]:size-[13px] [&_svg]:text-text-faint"

/** The left column's note at the bottom. */
export const SIDE_NOTE =
  'mt-auto border-t border-line p-2 text-[12px] leading-[1.5] text-text-faint'

/** The main column beside it. */
export const MAIN = 'flex min-h-0 min-w-0 flex-1 flex-col'

/** The bar over the rows: name, count, search, actions. */
export const BAR = 'flex flex-none items-center gap-[10px] border-b border-line px-[14px] py-[10px]'

/** Small faint text (counts, quiet cells, the pager's line). */
export const QUIET = 'text-[13px] text-text-faint'

/** The rows' scrolling area. */
export const ROWS = 'min-h-0 flex-1 overflow-auto'

/** The header cells: mono, faint, on ink-2. */
export const HEAD_CELL =
  'h-auto border-b border-line bg-ink-2 px-[5px] py-[9px] font-mono text-[12px] font-medium text-text-faint first:pl-[14px] last:pr-[14px]'

/** A row's cells. */
export const CELL =
  'overflow-hidden px-[5px] py-[9px] text-[13.5px] leading-[1.6] text-ellipsis whitespace-nowrap text-paper first:pl-[14px] last:pr-[14px]'

/** Every row: a line under it, no hover fill. */
export const ROW = 'border-b border-line hover:bg-transparent'

/** The pager line at the bottom. */
export const PAGER = 'flex flex-none items-center gap-[6px] border-t border-line px-[14px] py-2'

/** The pager's ‹ › and the bar's ↻: 26px bordered. */
export const SQUARE_BUTTON =
  "size-[26px] rounded-[6px] border border-line text-text-muted hover:bg-ink-3 hover:text-paper [&_svg:not([class*='size-'])]:size-[14px]"

/** The row actions (link, download, delete): faint 14px icons. */
export const ROW_ACTION =
  "size-5 rounded-[5px] text-text-faint hover:bg-ink-3 hover:text-paper [&_svg:not([class*='size-'])]:size-[14px]"

/** An empty or loading note inside the rows. */
export const ROWS_NOTE = 'p-4 text-[13.5px] text-text-muted'
