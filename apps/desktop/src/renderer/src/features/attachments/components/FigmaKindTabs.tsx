import type { FigmaScreen } from '@shared/models'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { KIND_TAB } from '../lib/classes'
import { KINDS } from '../lib/figma-screens'

type Kind = FigmaScreen['kind']

/** The Figma picker's tabs (only kinds the file has) and how many screens are picked. */
export function FigmaKindTabs({
  tab,
  counts,
  picked,
  onPick
}: {
  tab: Kind
  counts: Record<Kind, number>
  picked: number
  onPick: (k: Kind) => void
}): React.JSX.Element {
  return (
    <div className="flex items-center gap-3">
      <ToggleGroup
        type="single"
        aria-label="Kind of screen"
        value={tab}
        onValueChange={(v) => v && onPick(v as Kind)}
        className="flex-wrap gap-[2px]"
      >
        {KINDS.filter((k) => counts[k.id] > 0).map((k) => (
          <ToggleGroupItem key={k.id} value={k.id} className={KIND_TAB}>
            {k.label}
            <span className="text-text-faint">{counts[k.id]}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {picked > 0 && (
        <span className="ml-auto text-[12px] whitespace-nowrap text-text-muted">
          {picked} picked
        </span>
      )}
    </div>
  )
}
