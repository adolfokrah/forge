import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select'
import { RANGES } from '../hooks/useSiteHistory'

/** How far back the Live site log starts (frames split-logs: .lsel "Last hour ⌄"). */
export function LogsRangeSelect({
  hours,
  setHours
}: {
  hours: number
  setHours: (h: number) => void
}): React.JSX.Element {
  return (
    <Select value={String(hours)} onValueChange={(v) => setHours(Number(v))}>
      <SelectTrigger
        size="sm"
        aria-label="How far back"
        className="h-6 gap-2 rounded-[6px] bg-transparent px-[9px] py-0 text-[11.5px] text-text-muted data-[size=sm]:h-6 [&_svg:not([class*='size-'])]:size-3"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {RANGES.map((r) => (
          <SelectItem key={r.hours} value={String(r.hours)} className="text-[12px]">
            {r.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
