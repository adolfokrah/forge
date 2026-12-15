// The dialogs' look from the design (frames dlg-*: .dlg, .dh2, .lbl, .inp, .ul2, .opt2,
// .dfoot2…), shared by every dialog built on shadcn Dialog and AlertDialog.

/** The card: blocks sit 14px apart (the frame's .gap). Pass a width with it. */
export const CARD = 'gap-[14px]'

/** The title: 17px, medium. */
export const TITLE = 'text-[17px] leading-[1.6] font-medium tracking-[-0.01em] text-paper'

/** The line under the title. */
export const SUBTITLE = 'text-[13.5px] leading-[1.6] text-text-muted'

/** A paragraph of body copy. */
export const BODY = 'm-0 text-[13.5px] leading-[1.6] text-text-muted'

/** Small print under a field, or at the end of a dialog. */
export const NOTE = 'mt-1.5 block text-[12.5px] leading-[1.5] text-text-faint'

/** A field's label, above it. */
export const LABEL = 'mb-1.5 block text-[13px] leading-[1.6] font-normal text-text-muted'

/** The space between one field and the next label (frame: margin-top 12px). */
export const NEXT = 'mt-3'

/** A text box: 38px, on the page colour. Smaller (36px) with INPUT_SM. */
export const INPUT =
  'h-[38px] rounded-[8px] border-line bg-ink px-3 text-[14.5px] text-paper shadow-none md:text-[14.5px] dark:bg-ink placeholder:text-text-faint focus-visible:border-text-faint focus-visible:ring-[3px] focus-visible:ring-brand/20'
export const INPUT_SM = 'h-9 text-[14px] md:text-[14px]'

/** A text box with a faint prefix (owner/, https://): the group holds the border. */
export const INPUT_GROUP =
  'h-[38px] rounded-[8px] border-line bg-ink shadow-none dark:bg-ink has-[[data-slot=input-group-control]:focus-visible]:border-text-faint has-[[data-slot=input-group-control]:focus-visible]:ring-brand/20'
export const INPUT_PREFIX = 'pr-0 pl-3 text-[14.5px] font-normal text-text-faint'
export const INPUT_IN_GROUP = 'h-full pl-0! text-[14.5px] text-paper disabled:opacity-100'

/** A few lines of text. */
export const TEXTAREA =
  'min-h-[70px] rounded-[8px] border-line bg-ink px-3 py-2.5 text-[13.5px] text-paper shadow-none md:text-[13.5px] dark:bg-ink placeholder:text-text-faint focus-visible:border-text-faint focus-visible:ring-[3px] focus-visible:ring-brand/20'

/** A bordered list box (on ItemGroup), and its rows (on Item; a line between each). */
export const LIST = 'overflow-hidden rounded-[10px] border border-line bg-ink'
export const LIST_ROW =
  'flex-nowrap gap-2.5 rounded-none border-0 px-3 py-[9px] text-[13.5px] leading-[1.6] font-normal text-paper not-first:border-t not-first:border-line'

/** A row's second line, or its meta on the right. */
export const ROW_NOTE = 'block text-[12.5px] leading-[1.6] text-text-faint'

/** A file path or address in a row. */
export const MONO = 'font-mono text-[12.5px]'

/** A 16px checkbox: white when ticked, a faint ring when not. */
export const CHECK =
  'size-4 rounded-[4px] border-[1.5px] border-text-faint bg-transparent shadow-none dark:bg-transparent data-[state=checked]:border-paper data-[state=checked]:bg-paper data-[state=checked]:text-ink dark:data-[state=checked]:bg-paper disabled:cursor-default disabled:opacity-100 [&_svg]:size-3 [&_svg]:stroke-[3]'

/** An option card (frame: .opt2), white-edged when chosen. */
export const OPTION =
  'flex cursor-pointer items-start gap-2.5 rounded-[10px] border border-line bg-ink px-3 py-[11px] text-left has-[[data-state=checked]]:border-paper has-[[data-state=checked]]:bg-ink-3 has-disabled:cursor-default'

/** The option's round dot: a faint ring, a thick white ring when chosen. */
export const RADIO =
  'mt-0.5 size-4 border-[1.5px] border-text-faint bg-transparent shadow-none dark:bg-transparent data-[state=checked]:border-[5px] data-[state=checked]:border-paper [&_[data-slot=radio-group-indicator]]:hidden'
export const OPTION_TITLE = 'block text-[14px] leading-[1.6] font-medium text-paper'
export const OPTION_NOTE = 'block text-[12.5px] leading-[1.8] text-text-faint'

/** One character of a sign-in code: 40×48, mono 22px. */
export const CODE_BOX =
  'h-12 w-10 rounded-[8px] border border-line bg-ink font-mono text-[22px] font-medium text-paper shadow-none first:rounded-[8px] first:border-l last:rounded-[8px] dark:bg-ink'

/** "✓ Available." under a field. */
export const OK_LINE = 'mt-1.5 flex items-center gap-1.5 text-[13px] leading-[1.6] text-brand'

/** A quiet box with a glyph (frame: .warnbox). */
export const WARN =
  'flex gap-2.5 rounded-[10px] bg-ink-3 px-3 py-2.5 text-[13.5px] leading-[1.55] text-text-muted'

/** Something that went wrong. */
export const ERROR = 'm-0 text-[13px] leading-[1.5] text-destructive'

/** The footer: a line above, buttons on the right (18px below the last block). */
export const FOOTER = 'mt-1 flex-row items-center justify-end gap-2 border-t border-line pt-3.5'

/** Footer text on the left (frame: .help). */
export const HELP =
  'mr-auto text-[13px] text-text-muted underline decoration-(--line) underline-offset-[3px]'

/** Footer buttons: the quiet one (outline, sm), and the white one (default, sm). */
export const SECONDARY = 'hover:border-text-faint'
export const PRIMARY = 'px-3.5 text-[14px] font-medium'
