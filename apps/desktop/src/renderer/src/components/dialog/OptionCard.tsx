import type { ReactNode } from 'react'
import { RadioGroupItem } from '@renderer/components/ui/radio-group'
import { OPTION, OPTION_NOTE, OPTION_TITLE, RADIO } from '@renderer/lib/dialog-classes'
import { cn } from '@renderer/lib/cn'

/** One choice in a RadioGroup, drawn as the design's option card (frame: .opt2). */
export function OptionCard({
  value,
  title,
  note,
  end,
  disabled,
  className
}: {
  value: string
  title: ReactNode
  note: ReactNode
  /** Something on the right, like a Pro badge. */
  end?: ReactNode
  disabled?: boolean
  className?: string
}): React.JSX.Element {
  return (
    <label className={cn(OPTION, className)}>
      <RadioGroupItem value={value} disabled={disabled} className={RADIO} />
      <span className="flex-1">
        <span className={OPTION_TITLE}>{title}</span>
        <span className={OPTION_NOTE}>{note}</span>
      </span>
      {end}
    </label>
  )
}
