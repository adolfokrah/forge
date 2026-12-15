import type { FigmaScreen } from '@shared/models'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { KIND_TAB } from '../lib/classes'
import { KINDS } from '../lib/figma-screens'

type Kind = FigmaScreen['kind']

/** The Figma picker's tabs (.ftabs: only kinds the file has, with counts) and how many are picked. */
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
    <div className="mt-[12px] mb-[10px] flex items-center gap-[4px]">
      <ToggleGroup
        type="single"
        aria-label="Kind of screen"
        value={tab}
        onValueChange={(v) => v && onPick(v as Kind)}
        className="flex-wrap gap-[4px]"
      >
        {KINDS.filter((k) => counts[k.id] > 0).map((k) => (
          <ToggleGroupItem key={k.id} value={k.id} className={KIND_TAB}>
            {k.label}
            <em className="ml-[3px] text-text-faint not-italic">{counts[k.id]}</em>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {picked > 0 && (
        <span className="ml-auto text-[13.5px] font-medium whitespace-nowrap text-paper">
          {picked} picked
        </span>
      )}
    </div>
  )
}
