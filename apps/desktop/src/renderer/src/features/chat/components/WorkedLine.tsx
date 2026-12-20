import { CaretRight as ChevronRight } from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'
import { LOG_LINE } from '../lib/classes'

/** "Worked for 1m 05s ›": a finished reply's work, folded; clicking opens it. */
export function WorkedLine({
  label,
  open,
  onToggle
}: {
  label: string
  open: boolean
  onToggle: () => void
}): React.JSX.Element {
  return (
    <button
      type="button"
      data-testid="worked-line"
      aria-expanded={open}
      onClick={onToggle}
      className={cn(LOG_LINE, 'w-fit tabular-nums hover:text-paper')}
    >
      {label}
      <ChevronRight
        aria-hidden
        className={cn(
          'size-[15px] transition-transform motion-reduce:transition-none',
          open && 'rotate-90'
        )}
      />
    </button>
  )
}
