import { cn } from '@renderer/lib/cn'
import type { TourStep } from '../lib/steps'

/** One dot per step; the current one is long. Clicking a dot jumps to that step. */
export function TourDots({
  steps,
  index,
  onPick
}: {
  steps: TourStep[]
  index: number
  onPick: (index: number) => void
}): React.JSX.Element {
  return (
    <div className="tour-dots" role="tablist" aria-label="Tour steps">
      {steps.map((s, i) => (
        <button
          key={s.id}
          type="button"
          role="tab"
          aria-selected={i === index}
          title={s.label}
          className={cn('tour-dot', i === index && 'on')}
          onClick={() => onPick(i)}
        />
      ))}
    </div>
  )
}
