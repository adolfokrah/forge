import { CaretRight as ChevronRight, FilmSlate } from '@phosphor-icons/react'
import { Item } from '@renderer/components/ui/item'
import { Spinner } from '@renderer/components/ui/spinner'
import { useVideoCard } from '../hooks/useVideoCard'

/** A video the AI made while the person was on another tab: its still and name; opens it in Motion. */
export function VideoCard({
  projectId,
  id,
  ready
}: {
  projectId: string
  id: string
  ready: boolean
}): React.JSX.Element {
  const { poster, loading, name, open } = useVideoCard({ projectId, id, ready })
  return (
    <Item
      asChild
      variant="outline"
      className="mt-[4px] block w-full overflow-hidden rounded-[12px] border-line bg-ink-2 p-0 text-left hover:border-text-faint"
    >
      <button type="button" title="Open it in Motion" onClick={open}>
        <span className="relative grid aspect-video max-h-[300px] w-full place-items-center overflow-hidden border-b border-line bg-ink text-text-faint">
          {poster ? (
            <img src={poster} alt="" className="absolute inset-0 block size-full object-cover" />
          ) : loading ? (
            <Spinner className="size-4" />
          ) : (
            <FilmSlate className="size-[22px]" />
          )}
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
