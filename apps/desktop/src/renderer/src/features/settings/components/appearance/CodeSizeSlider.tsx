import { Slider } from '@renderer/components/ui/slider'
import { CODE_SIZE } from '../../lib/appearance'

/** The Code tab's text size: a slider between a small and a big "A", and the size in px. */
export function CodeSizeSlider({
  size,
  onChange
}: {
  size: number
  onChange: (size: number) => void
}): React.JSX.Element {
  return (
    <div className="flex shrink-0 items-center gap-[10px] text-[13px] text-text-muted">
      <span aria-hidden>A</span>
      <Slider
        aria-label="Code text size"
        className="w-[140px] **:data-[slot=slider-range]:bg-paper **:data-[slot=slider-thumb]:size-[14px] **:data-[slot=slider-thumb]:border-0 **:data-[slot=slider-thumb]:bg-paper **:data-[slot=slider-track]:h-1 **:data-[slot=slider-track]:rounded-[2px] **:data-[slot=slider-track]:bg-ink-3"
        min={CODE_SIZE.min}
        max={CODE_SIZE.max}
        step={1}
        value={[size]}
        onValueChange={([v]) => onChange(v)}
      />
      <span aria-hidden className="text-[16px]">
        A
      </span>
      <em className="w-10 text-right text-paper not-italic">{size} px</em>
    </div>
  )
}
