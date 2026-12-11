import type { ArtifactFrame } from '@shared/models'
import type { Picked, View } from '../types'
import { ChangePopover } from './ChangePopover'

/** The "change this" popover under an element picked in a frame (while its frame is on the page). */
export function PickedChange({
  picked,
  shown,
  view,
  onCancel,
  onSend
}: {
  picked: Picked
  shown: ArtifactFrame[]
  view: View
  onCancel: () => void
  onSend: (text: string) => void
}): React.JSX.Element | null {
  const f = shown.find((x) => x.id === picked.frame)
  if (!f) return null
  return (
    <ChangePopover
      key={picked.selector + picked.rect.y}
      picked={picked}
      left={Math.max(8, view.x + (f.x + picked.rect.x) * view.z)}
      top={view.y + (f.y + picked.rect.y + picked.rect.h) * view.z + 8}
      onCancel={onCancel}
      onSend={onSend}
    />
  )
}
