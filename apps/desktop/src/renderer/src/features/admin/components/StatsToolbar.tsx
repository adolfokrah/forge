import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { RANGES } from '../lib/admin-stats'

/** The stats' range picker and refresh button. */
export function StatsToolbar({
  days,
  setDays,
  isFetching,
  refresh
}: {
  days: number
  setDays: (days: number) => void
  isFetching: boolean
  refresh: () => void
}): React.JSX.Element {
  return (
    <div className="dd-toolbar">
      <span className="dd-sub">Totals only. Anonymous installs; no names or emails.</span>
      <div className="dd-range" role="tablist" aria-label="Time range">
        {RANGES.map((r) => (
          <button
            key={r.days}
            type="button"
            role="tab"
            aria-selected={days === r.days}
            className={cn(days === r.days && 'on')}
            onClick={() => setDays(r.days)}
          >
            {r.label}
          </button>
        ))}
      </div>
      <button type="button" className="icon-btn" title="Refresh" onClick={refresh}>
        <Icon name="refresh" spin={isFetching} />
      </button>
    </div>
  )
}
