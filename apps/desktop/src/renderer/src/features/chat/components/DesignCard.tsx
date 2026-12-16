import { CaretRight as ChevronRight, Layout } from '@phosphor-icons/react'
import { Item } from '@renderer/components/ui/item'
import { useDesignCard } from '../hooks/useDesignCard'

/** The card's picture width; the frame is drawn scaled down to it. */
const WIDTH = 520
const HEIGHT = 200

/** A Design frame the AI sketched while the board wasn't showing: the frame, small; opens Design. */
export function DesignCard({
  projectId,
  id
}: {
  projectId: string
  id: string
}): React.JSX.Element {
  const { frame, base, open } = useDesignCard(projectId, id)
  const k = frame ? WIDTH / frame.w : 1
  return (
    <Item
      asChild
      variant="outline"
      className="mt-[4px] block w-full overflow-hidden rounded-[12px] border-line bg-ink-2 p-0 text-left hover:border-text-faint"
    >
      <button type="button" title="Open it in Design" onClick={open}>
        <span className="relative grid h-[200px] w-full place-items-center overflow-hidden border-b border-line bg-ink text-text-faint">
          {frame && base ? (
            <iframe
              title={frame.name}
              src={`${base}/${frame.id}.html?v=${frame.version}`}
              sandbox="allow-scripts"
              scrolling="no"
              tabIndex={-1}
              loading="lazy"
              className="pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-white"
              style={{ width: frame.w, height: HEIGHT / k, transform: `scale(${k})` }}
            />
          ) : (
            <Layout className="size-[22px]" />
          )}
        </span>
        <span className="flex items-center gap-[10px] px-[12px] py-[9px] text-[13.5px]">
          <span className="min-w-0">
            <b className="block truncate font-medium">{frame?.name ?? id}</b>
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
