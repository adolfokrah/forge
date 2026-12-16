import { CaretRight as ChevronRight, FilmSlate } from '@phosphor-icons/react'
import { Item } from '@renderer/components/ui/item'
import { Spinner } from '@renderer/components/ui/spinner'

/** A video card's look: its still (or a spinner while it's made), its name, and where it opens. */
export function VideoCardView({
  name,
  picture,
  loading,
  onOpen
}: {
  name: string
  /** The video's still, or null while there's none. */
  picture: React.ReactNode
  loading: boolean
  onOpen: () => void
}): React.JSX.Element {
  return (
    <Item
      asChild
      variant="outline"
      className="mt-[4px] block w-full overflow-hidden rounded-[12px] border-line bg-ink-2 p-0 text-left hover:border-text-faint"
    >
      <button type="button" title="Open it in Motion" onClick={onOpen}>
        <span className="relative grid aspect-video max-h-[300px] w-full place-items-center overflow-hidden border-b border-line bg-ink text-text-faint">
          {picture ??
            (loading ? <Spinner className="size-4" /> : <FilmSlate className="size-[22px]" />)}
        </span>
        <span className="flex items-center gap-[10px] px-[12px] py-[9px] text-[13.5px]">
          <span className="min-w-0">
            <b className="block truncate font-medium">{name}</b>
            <small className="block truncate text-[12.5px] text-text-faint">Video</small>
          </span>
          <span className="ml-auto flex flex-none items-center gap-[5px] text-[13px] text-text-muted">
            Open in Motion <ChevronRight className="size-3" />
          </span>
        </span>
      </button>
    </Item>
  )
}
