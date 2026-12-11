import type { ArtifactFrame } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { SIZE_LABEL } from '../lib/constants'
import { isStyleFrame } from '../lib/frames'

/** A frame's name bar: drag it to move the frame; shows its size and whether it's being made or built. */
export function FrameHead({
  f,
  k,
  onMouseDown
}: {
  f: ArtifactFrame
  /** 1 / zoom: the bar keeps its size on screen. */
  k: number
  onMouseDown: (e: React.MouseEvent) => void
}): React.JSX.Element {
  return (
    <div
      className="art-frame-head"
      title="Drag to move"
      style={{ fontSize: 12 * k, top: -26 * k, height: 22 * k, gap: 6 * k }}
      onMouseDown={onMouseDown}
    >
      <span className="name">
        {isStyleFrame(f) && <Icon name="symbol-color" size={12} />}
        {f.name}
      </span>
      <span className="size">{SIZE_LABEL[f.size]}</span>
      {f.drafting && <span className="pill sketching">Sketching…</span>}
      {f.updating && <span className="pill sketching">Updating…</span>}
      {f.build?.state === 'building' && <span className="pill building">Building…</span>}
      {f.build?.state === 'built' && <span className="pill built">Built</span>}
    </div>
  )
}
