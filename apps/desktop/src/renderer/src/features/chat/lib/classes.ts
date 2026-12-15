// The chat's looks from the design (frames split-browser, chat-asks, chat-notices,
// split-chat-*), shared by its parts so every card and line matches.

/** A reply's formatted words (.ai): muted paragraphs, paper inline code. */
export const MARKDOWN = [
  'min-w-0 leading-[1.6] text-paper [overflow-wrap:anywhere]',
  '[&>*+*]:mt-[6px] [&_:is(p,li,blockquote)]:text-text-muted',
  '[&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:pl-[18px] [&_li+li]:mt-[2px]',
  '[&_:is(h1,h2,h3,h4)]:mt-[12px] [&_:is(h1,h2,h3,h4)]:font-medium [&_:is(h2,h3,h4)]:text-[13px] [&_h1]:text-[15px]',
  '[&_strong]:font-medium [&_strong]:text-paper',
  '[&_code]:rounded-[4px] [&_code]:bg-ink-3 [&_code]:px-[5px] [&_code]:py-px [&_code]:font-mono [&_code]:text-[12px] [&_code]:text-paper',
  '[&_pre]:overflow-x-auto [&_pre]:rounded-[8px] [&_pre]:border [&_pre]:border-line [&_pre]:bg-ink [&_pre]:px-[10px] [&_pre]:py-[8px] [&_pre_code]:bg-transparent [&_pre_code]:p-0',
  '[&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-[10px]',
  '[&_table]:block [&_table]:overflow-x-auto [&_table]:text-[12px] [&_:is(th,td)]:border [&_:is(th,td)]:border-line [&_:is(th,td)]:px-2 [&_:is(th,td)]:py-1 [&_th]:text-left',
  '[&_hr]:border-line [&_a]:text-paper [&_a]:underline [&_a]:underline-offset-2'
].join(' ')

/** A card in the chat (.cc2): permission, questions, plan, connector, preview stopped. */
export const CARD =
  'gap-0 rounded-[12px] border border-line bg-ink-2 p-[12px] text-[12.5px] text-paper shadow-none'

/** A card waiting on the person (.cc2.hot). */
export const CARD_HOT = 'border-[color-mix(in_srgb,var(--paper)_30%,transparent)]'

/** A card's title row (.ch2). */
export const CARD_TITLE =
  'mb-[8px] flex items-center gap-[8px] text-[13px] font-medium [&>svg]:size-[15px] [&>svg]:text-text-muted'

/** The design's small card buttons (.b3): 28px, 12px type. */
export const CARD_BUTTON = 'h-7 rounded-[8px] px-[11px] text-[12px] font-normal'

/** The primary card button (.b3.p): paper fill. */
export const CARD_BUTTON_PRIMARY = 'h-7 rounded-[8px] px-[11px] text-[12px] font-medium'

/** A faint line in the log (.step, .live). */
export const LOG_LINE = 'flex items-center gap-[8px] text-text-faint'

/** The composer row's quiet selectors (.sel): 28px, muted, ink-3 when open. */
export const SELECT =
  'h-7 gap-[6px] rounded-[8px] px-[8px] text-[12.5px] font-normal text-text-muted hover:bg-ink-3 hover:text-paper data-[state=open]:bg-ink-3 data-[state=open]:text-paper has-[>svg]:px-[8px]'

/** The composer row's icon buttons (.sel.icon). */
export const SELECT_ICON =
  'size-7 rounded-[8px] text-text-muted hover:bg-ink-3 hover:text-paper data-[state=open]:bg-ink-3 data-[state=open]:text-paper'

/** A menu option with a 26px icon tile, a title and a hint (.menu .o). */
export const MENU_OPTION =
  'items-start gap-[10px] rounded-[7px] px-[8px] py-[7px] text-[13px] text-paper focus:bg-ink-3 data-[state=checked]:bg-ink-3'

/** The 26px icon tile in a menu option (.ic2); paper when picked. */
export const MENU_TILE =
  'grid size-[26px] flex-none place-items-center rounded-[7px] border border-line bg-ink-3 text-paper [&>svg]:size-[14px]'

/** A menu's small heading (.menu h6). */
export const MENU_LABEL = 'px-[8px] pt-[8px] pb-[4px] text-[11px] font-medium text-text-faint'
