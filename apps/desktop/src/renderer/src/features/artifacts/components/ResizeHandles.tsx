import type { ArtifactFrame } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { CORNER_HANDLE, EDGE_HANDLE } from '../lib/classes'
import { EDGES } from '../lib/constants'
import type { Edge, Sizing } from '../types'

/** The selected frame's sides and corners, to resize it, and its size under it (live while it's resized). */
export function ResizeHandles({
  f,
  k,
  sizing,
  onStart,
  onFitPage
}: {
  f: ArtifactFrame
  k: number
  sizing: Sizing | null
  onStart: (f: ArtifactFrame, edge: Edge, e: React.MouseEvent) => void
  onFitPage: (f: ArtifactFrame, edge: Edge, e: React.MouseEvent) => void
}): React.JSX.Element {
  return (
    <>
      {EDGES.map((edge) => (
        <span
          key={edge}
          data-edge={edge}
          className={cn('absolute z-[6]', EDGE_HANDLE[edge], edge.length === 2 && CORNER_HANDLE)}
          style={{ '--k': k } as React.CSSProperties}
          title={
            edge === 'b'
              ? 'Drag to change the height. Double-click to fit the page again.'
              : 'Drag to resize'
          }
          onMouseDown={(e) => onStart(f, edge, e)}
          onDoubleClick={(e) => onFitPage(f, edge, e)}
        />
      ))}
      <span
        className="pointer-events-none absolute top-full left-1/2 z-[6] translate-x-[-50%] translate-y-[calc(8px*var(--k))] rounded-[calc(4px*var(--k))] bg-brand px-[calc(6px*var(--k))] py-[calc(2px*var(--k))] text-[calc(11px*var(--k))] whitespace-nowrap text-white"
        style={{ '--k': k } as React.CSSProperties}
      >
        {sizing?.id === f.id ? sizing.w : Math.round(f.w)} ×{' '}
        {sizing?.id === f.id ? sizing.h : Math.round(f.h)}
      </span>
    </>
  )
}
