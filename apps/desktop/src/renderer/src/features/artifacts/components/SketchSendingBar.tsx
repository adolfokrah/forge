import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { BAR_ACTION, FLOAT_BAR } from '../lib/classes'

/** While the AI turns a sketch into a design: the drawing can be hidden. */
export function SketchSendingBar({ onHide }: { onHide: () => void }): React.JSX.Element {
  return (
    <div
      data-board-panel
      className={cn(FLOAT_BAR, 'top-14 left-1/2 -translate-x-1/2')}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <Spinner className="size-3.5 text-text-faint" />
      Turning your sketch into a design…
      <Button variant="ghost" className={BAR_ACTION} onClick={onHide}>
        Hide sketch
      </Button>
    </div>
  )
}
