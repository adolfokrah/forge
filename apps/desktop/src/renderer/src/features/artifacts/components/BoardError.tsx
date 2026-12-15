import { cn } from '@renderer/lib/cn'
import { FLOAT_BAR } from '../lib/classes'

/** Something that went wrong, at the board's top; click it to dismiss. */
export function BoardError({
  text,
  onDismiss
}: {
  text: string
  onDismiss: () => void
}): React.JSX.Element {
  return (
    <div
      role="alert"
      title="Dismiss"
      className={cn(
        FLOAT_BAR,
        'top-14 left-1/2 z-40 max-w-[min(560px,calc(100%-32px))] -translate-x-1/2 cursor-pointer py-[7px] pr-3 whitespace-normal text-destructive'
      )}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={onDismiss}
    >
      {text}
    </div>
  )
}
