import { cn } from '@renderer/lib/cn'
import type { Column } from '../lib/columns'

/** Readable values: booleans as chips, dates in the person's own format, empty as a dash. */
export function Cell({
  value,
  column
}: {
  value: string | null
  column: Column
}): React.JSX.Element {
  if (value === null) return <span className="db-null">—</span>
  if (column.masked) return <span className="db-masked">••••••</span>
  if (/bool/.test(column.type))
    return (
      <span className={cn('db-bool', value === 'true' ? 'yes' : 'no')}>
        {value === 'true' ? 'Yes' : 'No'}
      </span>
    )
  if (/timestamp|date/.test(column.type)) {
    const d = new Date(value)
    if (!Number.isNaN(d.getTime()))
      return (
        <span>
          {d.toLocaleString(undefined, {
            dateStyle: 'medium',
            ...(/timestamp/.test(column.type) ? { timeStyle: 'short' } : {})
          })}
        </span>
      )
  }
  if (/int|numeric|real|double|decimal/.test(column.type))
    return <span className="db-num">{value}</span>
  return <span>{value}</span>
}
