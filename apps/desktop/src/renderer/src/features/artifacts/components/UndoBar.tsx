import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { BAR_ACTION, FLOAT_BAR } from '../lib/classes'

/** What was just deleted or tidied, with Undo. */
export function UndoBar({
  label,
  raised,
  onUndo
}: {
  label: string
  /** The selection bar is showing: sit above it. */
  raised: boolean
  onUndo: () => void
}): React.JSX.Element {
  return (
    <div
      role="status"
      className={cn(
        FLOAT_BAR,
        'left-1/2 z-[31] -translate-x-1/2',
        raised ? 'bottom-[112px]' : 'bottom-[66px]'
      )}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {label}
      <Button variant="ghost" className={cn(BAR_ACTION, 'text-paper')} onClick={onUndo}>
        Undo
      </Button>
    </div>
  )
}
