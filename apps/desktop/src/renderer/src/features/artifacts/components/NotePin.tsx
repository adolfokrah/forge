import type { ArtifactNote } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { KIND } from '../lib/constants'
import type { NoteAt } from '../types'

/** A note pinned on a frame: drag it to move it; its text shows while the frame is selected. */
export function NotePin({
  n,
  noteAt,
  k,
  showText,
  onMouseDown
}: {
  n: ArtifactNote
  noteAt: NoteAt | null
  k: number
  showText: boolean
  onMouseDown: (e: React.MouseEvent) => void
}): React.JSX.Element {
  return (
    <div
      className={cn('art-pin', noteAt?.id === n.id && 'dragging')}
      style={{
        left: noteAt?.id === n.id ? noteAt.x : n.x,
        top: noteAt?.id === n.id ? noteAt.y : n.y,
        transform: `scale(${k})`
      }}
      title="Drag to move this note"
      onMouseDown={onMouseDown}
    >
      <span className={cn('dot', `kind-${n.kind}`)}>
        <Icon name={KIND[n.kind].icon} size={14} />
      </span>
      {showText && (
        <span className="text">
          <b className={`kind-${n.kind}-fg`}>{KIND[n.kind].label}</b>
          {n.text}
        </span>
      )}
    </div>
  )
}
