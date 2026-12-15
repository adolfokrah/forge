import { cn } from '@renderer/lib/cn'
import { FLOAT_BAR } from '../lib/classes'

/** A short hint or notice over the board's bottom edge. */
export function BoardHint({
  text,
  raised
}: {
  text: string
  /** The selection bar is showing: sit above it. */
  raised: boolean
}): React.JSX.Element {
  return (
    <div
      role="status"
      className={cn(
        FLOAT_BAR,
        'pointer-events-none left-1/2 -translate-x-1/2 py-[7px] pr-3 text-text-muted',
        raised ? 'bottom-[112px]' : 'bottom-[66px]'
      )}
    >
      {text}
    </div>
  )
}
