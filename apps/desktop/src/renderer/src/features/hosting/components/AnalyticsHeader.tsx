import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { RANGES } from '../lib/analytics-format'
import { SEGMENT, SEGMENT_ITEM } from '../lib/analytics-classes'
import { cn } from '@renderer/lib/cn'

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
      <h2 className="flex-none text-[15px] font-medium">Analytics</h2>
      {host && <span className="min-w-0 truncate text-[13px] text-text-faint">{host}</span>}
      <span className="flex-1" />
      <ToggleGroup
        type="single"
        value={String(days)}
        onValueChange={(v) => v && setDays(Number(v))}
        aria-label="Time range"
        className={cn(SEGMENT, 'w-[140px] flex-none')}
      >
        {RANGES.map((r) => (
          <ToggleGroupItem key={r.days} value={String(r.days)} className={cn(SEGMENT_ITEM, 'px-0')}>
            {r.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Button
        variant="outline"
        size="icon"
        title="Refresh"
        aria-label="Refresh"
        className="size-[26px] flex-none rounded-[6px] text-text-muted [&_svg:not([class*=size-])]:size-[13px]"
        onClick={refresh}
      >
        <Icon name="refresh" />
      </Button>
    </div>
  )
}
