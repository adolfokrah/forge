import { Badge } from '@renderer/components/ui/badge'
import { friendlyDate } from '../lib/dates'
import type { Column } from '../lib/columns'

/** Readable values: booleans as Yes/No, dates as people say them, empty as a dash. */
export function Cell({
  value,
  column
}: {
  value: string | null
  column: Column
}): React.JSX.Element {
  if (value === null) return <span className="text-text-dim">—</span>
  if (column.masked) return <span className="text-text-faint">••••••</span>
  if (/bool/.test(column.type))
    return value === 'true' ? (
      <span>Yes</span>
    ) : (
      <Badge variant="outline" className="px-[6px]">
        No
      </Badge>
    )
  if (/timestamp|date/.test(column.type)) {
    const shown = friendlyDate(value, /timestamp/.test(column.type))
    if (shown) return <span>{shown}</span>
  }
  if (/int|numeric|real|double|decimal/.test(column.type))
    return <span className="tabular-nums">{value}</span>
  return <span>{value}</span>
}
