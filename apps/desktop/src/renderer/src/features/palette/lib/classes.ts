// The palette's looks from the design (frame split-palette: .pal, .pin, .pg2, .pr, .pf).

/** The panel: 600 wide, 90px from the top, rounded 14. */
export const PANEL =
  'top-[90px] w-[600px] max-w-[calc(100%-2rem)] translate-y-0 gap-0 overflow-hidden rounded-[14px] p-0 shadow-[0_40px_120px_-20px_var(--shade)] sm:max-w-[600px] data-[state=closed]:zoom-out-100 data-[state=open]:zoom-in-100'

/** The scrim behind it: the page dimmed, not blurred. */
export const SCRIM = 'bg-[color-mix(in_srgb,var(--ink)_55%,transparent)] backdrop-blur-none'

/** The search row. */
export const INPUT_ROW =
  '**:data-[slot=command-input-wrapper]:h-auto **:data-[slot=command-input-wrapper]:gap-2.5 **:data-[slot=command-input-wrapper]:border-line **:data-[slot=command-input-wrapper]:px-4 **:data-[slot=command-input-wrapper]:py-[14px] **:data-[slot=command-input-wrapper]:pr-16 **:data-[slot=command-input-wrapper]:[&>svg]:size-[17px] **:data-[slot=command-input-wrapper]:[&>svg]:text-text-faint **:data-[slot=command-input-wrapper]:[&>svg]:opacity-100'

/** A group and its heading ("Recently used", "Other commands"). */
export const GROUP =
  'p-0 [&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:text-text-faint'

/** A command row. */
export const ROW = 'mx-1.5 rounded-[8px] px-2.5 py-2 text-[13px] leading-[1.6] text-paper'

/** The small keys: esc, ↑ ↓ ↵ and shortcuts. */
export const KEY =
  'h-auto min-w-0 rounded-[5px] border border-line bg-ink px-1.5 py-0.5 font-mono text-[10.5px] font-normal text-text-muted'
