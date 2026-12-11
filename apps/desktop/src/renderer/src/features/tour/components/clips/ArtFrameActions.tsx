import { Icon } from '@renderer/components/ui/Icon'
import { FRAME_AT, FRAME_W } from '../../lib/artifacts-scene'

/** The toolbar over the selected frame: Build this, ask in chat, devices, move, copy, delete. */
export function ArtFrameActions({
  view
}: {
  view: { x: number; y: number; z: number }
}): React.JSX.Element {
  const f = FRAME_AT.bold
  return (
    <div
      className="art-actions"
      style={{ left: view.x + (f.x + FRAME_W) * view.z, top: view.y + f.y * view.z - 34 }}
    >
      <span className="btn" data-tour="build-this">
        <Icon name="rocket" size={14} /> Build this
      </span>
      <span className="sep" />
      <span className="icon-btn">
        <Icon name="comment-discussion" />
      </span>
      <span className="icon-btn">
        <Icon name="device-mobile" />
      </span>
      <span className="input art-move-page">Move to…</span>
      <span className="icon-btn">
        <Icon name="copy" />
      </span>
      <span className="icon-btn">
        <Icon name="trash" />
      </span>
    </div>
  )
}
