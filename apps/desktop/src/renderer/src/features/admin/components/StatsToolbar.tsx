import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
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
    <div className="flex items-center gap-[10px]">
      <span className="flex-1 text-[12px] text-text-faint">
        Totals only. Anonymous installs; no names or emails.
      </span>
      <ToggleGroup
        type="single"
        value={String(days)}
        onValueChange={(v) => v && setDays(Number(v))}
        aria-label="Time range"
        className="gap-[2px] rounded-[8px] border border-line bg-ink p-[3px]"
      >
        {RANGES.map((r) => (
          <ToggleGroupItem
            key={r.days}
            value={String(r.days)}
            className="h-auto min-w-0 rounded-[6px] px-[10px] py-[3px] text-[11.5px] font-normal text-text-muted hover:bg-ink-3 hover:text-paper data-[spacing=0]:first:rounded-[6px] data-[spacing=0]:last:rounded-[6px] data-[state=on]:bg-ink-3 data-[state=on]:text-paper"
          >
            {r.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Button
        variant="outline"
        size="icon"
        title="Refresh"
        aria-label="Refresh"
        className="size-[26px] rounded-[6px] text-text-muted"
        onClick={refresh}
      >
        <Icon name="refresh" spin={isFetching} className="size-[13px]" />
      </Button>
    </div>
  )
}
