import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import type { Match } from '../types'
import { HighlightedLabel } from './HighlightedLabel'

/** One command in the palette: icon, highlighted label and its shortcut keys. */
export function PaletteRow({
  match: x,
  selected,
  onHover,
  onRun
}: {
  match: Match
  selected: boolean
  onHover: () => void
  onRun: () => void
}): React.JSX.Element {
  return (
    <div
      role="option"
      aria-selected={selected}
      className={cn('row', selected && 'selected')}
      ref={(el) => {
        if (selected) el?.scrollIntoView({ block: 'nearest' })
      }}
      onMouseMove={onHover}
      onMouseDown={(e) => {
        e.preventDefault()
        onRun()
      }}
    >
      <Icon name={x.c.icon} />
      <span className="palette-label">
        <HighlightedLabel label={x.c.label} highlight={x.highlight} />
      </span>
      {x.c.keys && (
        <span className="kb">
          {x.c.keys.map((k) => (
            <span key={k} className="kbd">
              {k}
            </span>
          ))}
        </span>
      )}
    </div>
  )
}
