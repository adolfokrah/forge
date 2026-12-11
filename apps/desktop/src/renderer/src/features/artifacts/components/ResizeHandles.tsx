import type { ArtifactFrame } from '@shared/models'
import { EDGES } from '../lib/constants'
import type { Edge, Sizing } from '../types'

/** The selected frame's sides and corners, to resize it, and its size while it's resized. */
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
          className={`art-size art-size-${edge}`}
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
      {sizing?.id === f.id && (
        <span className="art-size-label" style={{ '--k': k } as React.CSSProperties}>
          {sizing.w} × {sizing.h}
        </span>
      )}
    </>
  )
}
