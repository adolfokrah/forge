import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { RANGES } from '../lib/analytics-format'

/** The Analytics tab's top line (frames: .anh): title, the site's address, range, refresh. */
export function AnalyticsHeader({
  host,
  days,
  setDays,
  refresh
}: {
  host: string | null
  days: number
  setDays: (days: number) => void
  refresh: () => void
}): React.JSX.Element {
  return (
    <div className="flex items-center gap-[10px]">
      <h2 className="text-[15px] font-medium">Analytics</h2>
      {host && <span className="truncate text-[13px] text-text-faint">{host}</span>}
      <span className="flex-1" />
      <ToggleGroup
        type="single"
        value={String(days)}
        onValueChange={(v) => v && setDays(Number(v))}
        aria-label="Time range"
        className="w-[140px] gap-[2px] rounded-[8px] border border-line bg-ink p-[3px]"
      >
        {RANGES.map((r) => (
          <ToggleGroupItem
            key={r.days}
            value={String(r.days)}
            className="h-auto min-w-0 flex-1 rounded-[6px] px-0 py-[3px] text-[12.5px] font-normal text-text-muted hover:bg-ink-3 hover:text-paper data-[spacing=0]:first:rounded-[6px] data-[spacing=0]:last:rounded-[6px] data-[state=on]:bg-ink-3 data-[state=on]:text-paper"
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
        className="size-[26px] rounded-[6px] text-text-muted [&_svg:not([class*=size-])]:size-[13px]"
        onClick={refresh}
      >
        <Icon name="refresh" />
      </Button>
    </div>
  )
}
