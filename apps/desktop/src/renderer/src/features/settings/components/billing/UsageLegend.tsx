import { short } from '../../lib/usage-format'

/** Under a usage chart: what the line and the dashed allowance are. */
export function UsageLegend({
  unit,
  included,
  hidden
}: {
  unit: string
  included: number
  /** The allowance is too far above the line to draw. */
  hidden: boolean
}): React.JSX.Element {
  return (
    <div className="mt-2 flex gap-[14px] text-[11px] text-text-muted">
      <span className="flex items-center gap-[6px]">
        <i aria-hidden className="w-[14px] border-t-2 border-brand" />
        Used{unit}
      </span>
      <span className="flex items-center gap-[6px]">
        <i aria-hidden className="w-[14px] border-t-[1.5px] border-dashed border-text-muted" />
        {hidden ? `Included (${short(included)}${unit}, off the chart)` : `Included${unit}`}
      </span>
    </div>
  )
}
