// Class lists for the preview's problem states (frames preview-problems: .pf, .ebar, .b3).

/**
 * A bar about the preview (.ebar): above the well, never over the site, which is a native
 * view nothing in the page can cover.
 */
export const PROBLEM_BAR =
  'mx-2 mb-2 flex flex-none items-center gap-[10px] rounded-[10px] border border-line bg-ink-2 px-3 py-[9px] text-[12px] text-text-muted shadow-[0_16px_40px_-16px_var(--shade)] [&_b]:font-medium [&_b]:text-paper'

/** A bar's 28px buttons (.b3): outlined; add bg/primary classes for the main one. */
export const BAR_BUTTON = 'h-7 flex-none rounded-[8px] px-[11px] text-[12px] has-[>svg]:px-[11px]'

/** The centred state in the well (.pf .pfi): failed, waiting to start, loading. */
export const WELL_STATE = 'grid flex-1 place-items-center overflow-auto p-[30px]'

/** The 44px tile over a centred state (.pfi .ico). */
export const STATE_TILE =
  'mx-auto mb-[14px] grid size-11 place-items-center rounded-[12px] border border-line bg-ink-3 text-paper [&_svg]:size-5'
