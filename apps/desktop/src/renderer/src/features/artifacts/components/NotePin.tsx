import type { ArtifactNote } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { KIND } from '../lib/constants'
import type { NoteAt } from '../types'

/** A numbered note pinned on a frame: click it to read or change it, drag it to move it. */
export function NotePin({
  n,
  num,
  noteAt,
  k,
  onMouseDown
}: {
  n: ArtifactNote
  /** Its number on the page. */
  num: number
  noteAt: NoteAt | null
  k: number
  onMouseDown: (e: React.MouseEvent) => void
}): React.JSX.Element {
  const dragged = noteAt?.id === n.id
  return (
    <span
      data-testid="note-pin"
      className={cn(
        'absolute z-[4] grid size-5 origin-top-left cursor-grab place-items-center rounded-[50%_50%_50%_4px] bg-paper text-[11.5px] font-semibold text-ink',
        dragged && 'cursor-grabbing'
      )}
      style={{
        left: dragged ? noteAt.x : n.x,
        top: dragged ? noteAt.y : n.y,
        transform: `scale(${k})`
      }}
      title={`${KIND[n.kind].label}: ${n.text}`}
      onMouseDown={onMouseDown}
    >
      {num}
    </span>
  )
}
