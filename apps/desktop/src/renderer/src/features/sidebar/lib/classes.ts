// The sidebar's row looks from the design (frames split-*: .side .m, .s, .pj), shared by
// its menu buttons so every row matches.

/** A sidebar row: New chat, Artifacts, a project, a chat. */
export const ROW =
  'h-auto gap-[9px] rounded-[7px] px-[9px] py-[7px] text-[14px] leading-[1.4] text-text-muted hover:bg-ink-hover hover:text-paper active:bg-ink-3 active:text-paper data-[active=true]:bg-ink-3 data-[active=true]:font-normal data-[active=true]:text-paper [&>svg]:size-[15px]'

/** Takes back the right padding the menu keeps for its action button, so a chat row uses its full width. */
export const FULL_WIDTH = 'group-has-data-[sidebar=menu-action]/menu-item:pr-[9px]'

/** A title's right end fades out while the delete button lies over it (hover or keyboard focus). */
export const FADE_FOR_DELETE =
  'group-hover/chat:[mask-image:linear-gradient(to_right,#000_calc(100%-28px),transparent_calc(100%-12px))] group-focus-within/chat:[mask-image:linear-gradient(to_right,#000_calc(100%-28px),transparent_calc(100%-12px))]'

/** The Search row: a filled field, one step off the sidebar's own background. */
export const SEARCH_ROW = 'mb-1 bg-row-field hover:bg-ink-hover'

/** The faint small rows: "Show 6 more", "All projects". */
export const MORE_ROW = 'text-[13px] text-text-faint'

/** Times and counts at a row's right edge. */
export const ROW_TIME = 'ml-auto shrink-0 text-[13px] text-text-faint'

/** The sidebar's top-row icon buttons (hide the sidebar, search): 26px, faint until hovered. */
export const TOP_BUTTON =
  'app-no-drag size-[26px] rounded-md text-text-faint hover:bg-ink-hover hover:text-paper [&_svg]:size-[15px]'
