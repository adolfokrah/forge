import { Input } from '@renderer/components/ui/input'
import { cn } from '@renderer/lib/cn'
import { FIELD } from '../lib/classes'

/** A page's name or site address, typed in place in the page picker: Enter keeps it, Escape doesn't. */
export function PageRowInput({
  value,
  placeholder,
  label,
  onDone
}: {
  value: string
  placeholder?: string
  label: string
  /** The text to keep, or null to keep what was there. */
  onDone: (text: string | null) => void
}): React.JSX.Element {
  return (
    <Input
      autoFocus
      aria-label={label}
      defaultValue={value}
      placeholder={placeholder}
      className={cn(FIELD, 'h-6 flex-1 px-1.5')}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'Enter') onDone(e.currentTarget.value)
        if (e.key === 'Escape') onDone(null)
      }}
      onBlur={(e) => onDone(e.currentTarget.value)}
    />
  )
}
