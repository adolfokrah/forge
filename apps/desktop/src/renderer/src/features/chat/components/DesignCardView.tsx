import { CaretRight as ChevronRight, Layout } from '@phosphor-icons/react'
import { Item } from '@renderer/components/ui/item'

/** A Design card's look: the frame drawn small (or the board's icon), its name, and where it opens. */
export function DesignCardView({
  name,
  picture,
  onOpen
}: {
  name: string
  /** The frame, drawn small; null once it's gone from the board. */
  picture: React.ReactNode
  onOpen: () => void
}): React.JSX.Element {
  return (
    <Item
      asChild
      variant="outline"
      className="mt-[4px] block w-full overflow-hidden rounded-[12px] border-line bg-ink-2 p-0 text-left hover:border-text-faint"
    >
      <button type="button" title="Open it in Design" onClick={onOpen}>
        <span className="relative grid h-[200px] w-full place-items-center overflow-hidden border-b border-line bg-ink text-text-faint">
          {picture ?? <Layout className="size-[22px]" />}
        </span>
        <span className="flex items-center gap-[10px] px-[12px] py-[9px] text-[13.5px]">
          <span className="min-w-0">
            <b className="block truncate font-medium">{name}</b>
            <small className="block truncate text-[12.5px] text-text-faint">Design</small>
          </span>
          <span className="ml-auto flex flex-none items-center gap-[5px] text-[13px] text-text-muted">
            Open in Design <ChevronRight className="size-3" />
          </span>
        </span>
      </button>
    </Item>
  )
}
