import { PencilSimple as Pencil } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import { cn } from '@renderer/lib/cn'
import { BAR_ACTION, BAR_DIVIDER, BAR_PRIMARY, FLOAT_BAR } from '../lib/classes'

/** Text retyped in frames, waiting: send it to the AI or discard it. */
export function TextEditsBar({
  count,
  onSend,
  onDiscard
}: {
  count: number
  onSend: () => void
  onDiscard: () => void
}): React.JSX.Element {
  return (
    <div
      data-board-panel
      className={cn(FLOAT_BAR, 'top-14 left-1/2 -translate-x-1/2')}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <Pencil className="size-3.5 text-text-faint" />
      {count === 1 ? '1 text change' : `${count} text changes`}
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <Button variant="ghost" className={BAR_ACTION} onClick={onDiscard}>
        Discard
      </Button>
      <Button className={BAR_PRIMARY} onClick={onSend}>
        Send to AI
      </Button>
    </div>
  )
}
