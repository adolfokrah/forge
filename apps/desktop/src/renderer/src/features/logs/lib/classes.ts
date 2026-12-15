// Class lists for the logs dock (frames split-logs: .ptab, .lib).

/** A tab in the dock's header: 12px, muted; the open one on ink-3. */
export const DOCK_TAB =
  'h-auto flex-none gap-[6px] rounded-[6px] border-0 px-[10px] py-1 text-[12px] font-normal text-text-muted shadow-none group-data-[orientation=horizontal]/tabs:after:hidden hover:text-paper data-[state=active]:bg-ink-3 group-data-[variant=line]/tabs-list:data-[state=active]:bg-ink-3 data-[state=active]:text-paper dark:text-text-muted dark:hover:text-paper dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-ink-3 dark:data-[state=active]:text-paper'

/** The dock's 24px icon buttons (Clear, Hide logs). */
export const DOCK_ICON =
  "size-6 rounded-[6px] text-text-faint hover:bg-ink-3 hover:text-paper [&_svg:not([class*='size-'])]:size-[14px]"
