import { Check, CaretRight as ChevronRight } from '@phosphor-icons/react'
import { CommandItem } from '@renderer/components/ui/command'
import { cn } from '@renderer/lib/cn'

/** One choice in the source menu: an icon tile, its name and what it does, and a tick or "›". */
export function SourceOption({
  icon,
  title,
  detail,
  selected,
  opensMore,
  onSelect
}: {
  icon: React.ReactNode
  title: string
  detail: string
  selected: boolean
  opensMore?: boolean
  onSelect: () => void
}): React.JSX.Element {
  return (
    <CommandItem
      value={title}
      onSelect={onSelect}
      data-checked={selected}
      className="items-center gap-2.5 px-2 py-[7px] data-[checked=true]:bg-ink-3"
    >
      <span
        className={cn(
          'grid size-[26px] shrink-0 place-items-center self-start rounded-[7px] border border-line bg-ink-3 text-paper [&_svg]:size-3.5! [&_svg]:text-current!',
          selected && 'border-transparent bg-paper text-ink'
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 leading-[1.6] text-paper">
        {title}
        <small className="block text-[12.5px] leading-[1.4] break-words whitespace-normal text-text-faint">
          {detail}
        </small>
      </span>
      {selected ? (
        <Check className="size-3! text-paper!" />
      ) : opensMore ? (
        <ChevronRight className="size-3!" />
      ) : null}
    </CommandItem>
  )
}
