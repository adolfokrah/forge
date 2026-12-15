import { InputGroup, InputGroupInput } from '@renderer/components/ui/input-group'
import { cn } from '@renderer/lib/cn'

/** The search box in a Neon bar (frames: .srch): 28px on ink-2; Enter searches at once. */
export function SearchField({
  value,
  onChange,
  onSubmit,
  placeholder,
  label,
  className
}: {
  value: string
  onChange: (text: string) => void
  onSubmit: () => void
  placeholder: string
  label: string
  className?: string
}): React.JSX.Element {
  return (
    <form
      className={cn('w-[170px] flex-none', className)}
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <InputGroup className="h-7 rounded-[7px] border-line bg-ink-2 shadow-none dark:bg-ink-2">
        <InputGroupInput
          aria-label={label}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-full px-[10px] text-[12px] text-paper placeholder:text-text-faint"
        />
      </InputGroup>
    </form>
  )
}
