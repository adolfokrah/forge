import type { ArtifactFrame } from '@shared/models'
import { CircleHalf as Contrast } from '@phosphor-icons/react'
import { Badge } from '@renderer/components/ui/badge'
import { cn } from '@renderer/lib/cn'
import type { FrameKind } from '../lib/frame-look'

/** A frame's title row: drag it to move the frame; shows whether it's being made or built. */
export function FrameHead({
  f,
  kind,
  k,
  onMouseDown
}: {
  f: ArtifactFrame
  kind: FrameKind
  /** 1 / zoom: the row keeps its size on screen. */
  k: number
  onMouseDown: (e: React.MouseEvent) => void
}): React.JSX.Element {
  const tag = { fontSize: 10 * k, padding: `${k}px ${6 * k}px`, gap: 4 * k }
  const purple = kind === 'component' || kind === 'style'
  return (
    <div
      data-testid="frame-head"
      className="absolute left-0 flex cursor-pointer items-center whitespace-nowrap text-text-muted"
      title="Drag to move"
      style={{ fontSize: 11.5 * k, top: -23 * k, height: 17 * k, gap: 6 * k }}
      onMouseDown={onMouseDown}
    >
      <span
        className={cn('inline-flex items-center', purple && 'text-(--component)')}
        style={{ gap: 4 * k }}
      >
        {kind === 'style' && <Contrast style={{ width: 12 * k, height: 12 * k }} />}
        {f.name}
      </span>
      {f.drafting && (
        <Badge variant="outline" style={tag}>
          Sketching…
        </Badge>
      )}
      {f.updating && (
        <Badge variant="outline" style={tag}>
          Updating…
        </Badge>
      )}
      {f.build?.state === 'building' && (
        <Badge variant="outline" style={tag}>
          Building…
        </Badge>
      )}
      {f.build?.state === 'built' && (
        <Badge className="bg-brand/15 font-medium text-brand" style={tag}>
          built
        </Badge>
      )}
    </div>
  )
}
