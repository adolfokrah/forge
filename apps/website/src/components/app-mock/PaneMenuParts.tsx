import { ArrowSquareOut } from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'

/** The dropdown under Save or Publish, like the app's: 320px, rounded 12, right-aligned. */
export const PANE_MENU =
  'absolute top-[calc(100%+8px)] right-0 z-30 w-[320px] rounded-[12px] border border-(--am-line) bg-(--am-card) p-[6px] text-left text-(--am-paper) shadow-[0_24px_60px_-16px_#000]'

export const PANE_MENU_LINE = 'mx-1 my-[6px] h-px bg-(--am-line)'

/** The top of the menu: an 18px mark, a name, a line under it, and a link out. */
export function MenuHead({ icon: I, title, sub, link }: { icon: Icon; title: string; sub: React.ReactNode; link: string }): React.JSX.Element {
  return (
    <div className="flex items-center gap-[10px] px-2 pt-2 pb-[10px]">
      <I className="size-[18px] flex-none" weight="fill" />
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[14px] font-medium">{title}</b>
        <small className="block text-[12.5px] leading-[1.45] text-(--am-faint)">{sub}</small>
      </span>
      <span className="grid size-6 place-items-center rounded-[6px] text-(--am-faint) hover:bg-(--am-ink-3)" title={link} aria-hidden>
        <ArrowSquareOut className="size-[14px]" />
      </span>
    </div>
  )
}

/** The boxed status line: how things stand. */
export function MenuNote({ title, children }: { title: string; children?: React.ReactNode }): React.JSX.Element {
  return (
    <div className="mx-1 mb-[6px] rounded-[9px] border border-(--am-line) bg-(--am-ink) px-[10px] py-[9px]">
      <b className="block text-[13.5px] font-medium">{title}</b>
      {children && <small className="block text-[12.5px] leading-[1.45] text-(--am-faint)">{children}</small>}
    </div>
  )
}

/** A row: a 26px icon tile, a title with a line under it, and something at the end. The primary row is filled. */
export function MenuTileItem({
  icon: I,
  title,
  description,
  primary,
  quiet,
  disabled,
  trailing,
  onClick
}: {
  icon: Icon
  title: string
  description?: string
  primary?: boolean
  quiet?: boolean
  disabled?: boolean
  trailing?: React.ReactNode
  onClick?: () => void
}): React.JSX.Element {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center gap-[10px] rounded-[8px] px-2 py-[7px] text-left hover:bg-(--am-ink-3) disabled:pointer-events-none disabled:opacity-50 ${primary ? 'bg-(--am-ink-3)' : ''}`}
    >
      <span
        className={`grid size-[26px] flex-none place-items-center rounded-[7px] border ${primary ? 'border-transparent bg-(--am-paper) text-(--am-ink)' : 'border-(--am-line) bg-(--am-ink-3)'}`}
      >
        <I className="size-[14px]" />
      </span>
      <span className="min-w-0 flex-1">
        <b className={`block truncate text-[14px] font-medium ${quiet ? 'text-(--am-muted)' : ''}`}>{title}</b>
        {description && <small className="block text-[12.5px] leading-[1.45] text-(--am-faint)">{description}</small>}
      </span>
      {trailing}
    </button>
  )
}
