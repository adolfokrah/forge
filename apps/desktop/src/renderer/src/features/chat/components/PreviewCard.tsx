import { AppWindow, CaretRight as ChevronRight } from '@phosphor-icons/react'
import { Item } from '@renderer/components/ui/item'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { pageLabel } from '../lib/page-label'
import { sectionOf } from '../lib/previews'
import { usePreviewCard } from '../hooks/usePreviewCard'

/**
 * A page the AI built (.pcard): its picture, its name and path; opens it in the Preview.
 * The picture keeps its shape as the chat widens (a fixed height turned it into a strip).
 */
export function PreviewCard({
  projectId,
  path,
  reply,
  ready,
  big = false
}: {
  projectId: string
  path: string
  /** The reply's text: the card's picture is saved for this reply. */
  reply: string
  /** The reply is finished (the picture is taken then, once). */
  ready: boolean
  /** The first card of a reply: taller, and says where it opens. */
  big?: boolean
}): React.JSX.Element {
  const { shot, open } = usePreviewCard({ projectId, path, reply, ready })
  const section = sectionOf(path)
  return (
    <Item
      asChild
      variant="outline"
      className="block w-full overflow-hidden rounded-[12px] border-line bg-ink-2 p-0 text-left hover:border-text-faint"
    >
      <button type="button" title="Open it in the Preview" onClick={open}>
        <span
          className={cn(
            'relative grid aspect-[10/3] max-h-[200px] w-full place-items-center overflow-hidden border-b border-line bg-ink text-text-faint',
            big && 'aspect-[8/3] max-h-[340px]'
          )}
        >
          {shot.data ? (
            <img
              src={shot.data}
              alt=""
              className="absolute inset-0 block size-full object-cover object-top"
            />
          ) : !ready || shot.isFetching ? (
            <Spinner className="size-4" />
          ) : (
            <AppWindow className="size-[22px]" />
          )}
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
