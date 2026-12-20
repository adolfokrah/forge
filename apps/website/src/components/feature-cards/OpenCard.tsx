import { CaretRight, type Icon } from '@phosphor-icons/react'

/** The chat's card for something Forge made: an icon tile, its name, a line under it and where it opens. */
export function OpenCard({
  icon: I,
  title,
  sub,
  action,
  className = ''
}: {
  icon: Icon
  title: string
  sub: string
  action: string
  className?: string
}): React.JSX.Element {
  return (
    <div
      className={`flex items-center gap-[12px] rounded-[14px] border border-(--am-line-strong) bg-(--am-ink) px-[13px] py-[12px] ${className}`}
    >
      <span className="grid size-[36px] flex-none place-items-center rounded-[9px] bg-(--am-ink-3)">
        <I className="size-[17px]" />
      </span>
      <span className="min-w-0 flex-1">
        <b className="block text-[15px] font-medium">{title}</b>
        <small className="block text-[13.5px] text-(--am-faint)">{sub}</small>
      </span>
      <span className="flex items-center gap-1 text-[14px] text-(--am-muted)">
        {action}
        <CaretRight className="size-3" />
      </span>
    </div>
  )
}
