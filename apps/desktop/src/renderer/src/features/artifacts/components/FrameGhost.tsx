import type { ArtifactSize } from '@shared/models'
import { NEW_SIZE, SIZE_LABEL } from '../lib/constants'
import type { View } from '../types'

/** The frame tool's outline: where the new frame goes, at its size. */
export function FrameGhost({
  ghost,
  view,
  frameSize
}: {
  ghost: { x: number; y: number }
  view: View
  frameSize: ArtifactSize
}): React.JSX.Element {
  return (
    <div
      className="pointer-events-none absolute z-[15] rounded-[6px] border-2 border-dashed border-brand bg-brand/5"
      style={{
        left: view.x + ghost.x * view.z,
        top: view.y + ghost.y * view.z,
        width: NEW_SIZE[frameSize].w * view.z,
        height: NEW_SIZE[frameSize].h * view.z
      }}
    >
      <span className="absolute -top-5.5 left-0 text-[11px] whitespace-nowrap text-brand">
        {SIZE_LABEL[frameSize]}
      </span>
    </div>
  )
}
