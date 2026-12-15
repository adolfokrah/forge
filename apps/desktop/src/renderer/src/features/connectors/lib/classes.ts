// Class lists shared by the Connectors page's pieces (frame split-connectors).

/** A category pill (frames: .cats span). */
export const PILL =
  'h-auto min-w-0 rounded-full px-[10px] py-[5px] text-[12.5px] font-normal text-text-muted hover:bg-ink-3 hover:text-paper data-[spacing=0]:first:rounded-full data-[spacing=0]:last:rounded-full data-[state=on]:bg-ink-3 data-[state=on]:text-paper'

/** A detail tab in the segmented control (frames: .dt span). */
export const DETAIL_TAB =
  'h-auto flex-1 rounded-[7px] border-0 py-[5px] text-[12.5px] font-normal text-text-muted shadow-none hover:text-paper data-[state=active]:bg-ink-3 data-[state=active]:text-paper dark:text-text-muted dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-ink-3 dark:data-[state=active]:text-paper'

/** A setup step in the detail's Settings tab: a line under each (frames: .kv rows). */
export const SETUP_ROW = 'flex flex-col items-start gap-2 border-b border-line py-3'

/** A link-like action inside setup copy ("Disconnect", "Get a key"). */
export const INLINE_LINK = 'h-auto p-0 text-[12.5px] font-normal text-paper'
