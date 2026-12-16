import { AppWindow, CaretRight as ChevronRight } from '@phosphor-icons/react'
import { Item } from '@renderer/components/ui/item'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { pageLabel } from '../lib/page-label'
import { sectionOf } from '../lib/previews'

/**
 * A page card's look (.pcard): its picture (or a spinner while it's taken), its name and
 * path, and where it opens. The picture keeps its shape as the chat widens.
 */
export function PreviewCardView({
  path,
  picture,
  loading,
  big = false,
  onOpen
}: {
  path: string
  /** The page's picture, or null while there's none. */
  picture: React.ReactNode
  loading: boolean
  /** The first card of a reply: taller, and says where it opens. */
  big?: boolean
  onOpen: () => void
}): React.JSX.Element {
  const section = sectionOf(path)
  return (
    <Item
      asChild
      variant="outline"
      className="block w-full overflow-hidden rounded-[12px] border-line bg-ink-2 p-0 text-left hover:border-text-faint"
    >
      <button type="button" title="Open it in the Preview" onClick={onOpen}>
        <span
          className={cn(
            'relative grid aspect-[10/3] max-h-[200px] w-full place-items-center overflow-hidden border-b border-line bg-ink text-text-faint',
            big && 'aspect-[8/3] max-h-[340px]'
          )}
        >
          {picture ??
            (loading ? <Spinner className="size-4" /> : <AppWindow className="size-[22px]" />)}
          {section && (
            <span className="absolute top-[10px] left-[10px] rounded-full bg-paper px-[8px] py-[2px] text-[11.5px] font-medium text-ink">
              #{section}
            </span>
          )}
        </span>
        <span className="flex items-center gap-[10px] px-[12px] py-[9px] text-[13.5px]">
          <span className="min-w-0">
            <b className="block truncate font-medium">{pageLabel(path)}</b>
            <small className="block truncate text-[12.5px] text-text-faint">{path}</small>
          </span>
          {big && (
            <span className="ml-auto flex flex-none items-center gap-[5px] text-[13px] text-text-muted">
              Open in the Preview <ChevronRight className="size-3" />
            </span>
          )}
        </span>
      </button>
    </Item>
  )
}
