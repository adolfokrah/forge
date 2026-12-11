import type { FigmaScreen } from '@shared/models'
import { cn } from '@renderer/lib/cn'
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
    <div className="figma-tabs" role="tablist">
      {KINDS.filter((k) => counts[k.id] > 0).map((k) => (
        <button
          key={k.id}
          type="button"
          role="tab"
          aria-selected={tab === k.id}
          className={cn('figma-tab', tab === k.id && 'on')}
          onClick={() => onPick(k.id)}
        >
          {k.label} <span className="count">{counts[k.id]}</span>
        </button>
      ))}
      {picked > 0 && <span className="figma-picked">{picked} picked</span>}
    </div>
  )
}
