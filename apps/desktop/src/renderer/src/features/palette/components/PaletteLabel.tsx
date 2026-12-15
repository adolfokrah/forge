import { cn } from '@renderer/lib/cn'
import type { LabelRun } from '../lib/label-parts'

/** A command's label: the area in grey, the action in white, matched letters in the brand colour. */
export function PaletteLabel({
  area,
  action
}: {
  area: LabelRun[]
  action: LabelRun[]
}): React.JSX.Element {
  const runs = (list: LabelRun[]): React.ReactNode =>
    list.map((r, i) => (
      <span key={i} className={cn(r.marked && 'font-semibold text-brand')}>
        {r.text}
      </span>
    ))
  return (
    <span className="min-w-0 flex-1 truncate">
      {area.length > 0 && <span className="mr-1 text-text-muted">{runs(area)}</span>}
      {runs(action)}
    </span>
  )
}
