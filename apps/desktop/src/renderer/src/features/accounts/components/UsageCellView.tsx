import { Progress } from '@renderer/components/ui/progress'
import { whenText } from '@renderer/lib/format'
import { cn } from '@renderer/lib/cn'
import type { UsageCell } from '../lib/usage-cells'

/** One usage cell: label and amount, a thin bar for plan windows, and when it resets. */
export function UsageCellView({
  cell,
  wide
}: {
  cell: UsageCell
  /** A lone cell spans both columns. */
  wide: boolean
}): React.JSX.Element {
  return (
    <div className={cn('py-[3px] pl-[34px]', wide && 'col-span-2')}>
      <div className="flex justify-between gap-2 text-[11.5px] leading-[1.6] text-text-muted">
        <span className="truncate">{cell.label}</span>
        <span
          className={cn(
            'shrink-0',
            cell.level === 'mid' && 'text-paper',
            cell.level === 'hi' && 'font-semibold text-paper'
          )}
        >
          {cell.value}
        </span>
      </div>
      {cell.percent !== null && (
        <Progress
          value={cell.percent}
          aria-label={cell.label}
          className={cn(
            'mt-[5px] mb-[3px] h-1 rounded-[2px] bg-ink-3 *:data-[slot=progress-indicator]:rounded-[2px] *:data-[slot=progress-indicator]:bg-text-muted',
            cell.level !== 'low' && '*:data-[slot=progress-indicator]:bg-paper'
          )}
        />
      )}
      {cell.resetsAt && (
        <small className="block text-[10.5px] leading-[1.6] text-text-faint">
          Resets {whenText(cell.resetsAt)}
        </small>
      )}
    </div>
  )
}
