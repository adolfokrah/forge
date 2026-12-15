import { Label } from '@renderer/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@renderer/components/ui/radio-group'
import { cn } from '@renderer/lib/cn'
import { THEMES } from '../../lib/appearance'

/** Dark, light or match the system, each as a small swatch with its name. */
export function ThemeChoice({
  theme,
  onChange
}: {
  theme: 'dark' | 'light' | 'system'
  onChange: (theme: 'dark' | 'light' | 'system') => void
}): React.JSX.Element {
  return (
    <RadioGroup
      aria-label="Theme"
      className="flex shrink-0 gap-2"
      value={theme}
      onValueChange={(v) => onChange(v as typeof theme)}
    >
      {THEMES.map((t) => (
        <Label
          key={t.id}
          htmlFor={`theme-${t.id}`}
          className="flex cursor-pointer flex-col items-center gap-[6px] text-[11.5px] leading-[1.6] font-normal text-text-muted has-[[data-state=checked]]:text-paper"
        >
          <RadioGroupItem id={`theme-${t.id}`} value={t.id} className="sr-only" />
          <i
            aria-hidden
            className={cn(
              'h-9 w-14 rounded-[7px] border border-line',
              t.swatch,
              theme === t.id && 'outline-[1.5px] outline-offset-2 outline-paper outline-solid'
            )}
          />
          {t.label}
        </Label>
      ))}
    </RadioGroup>
  )
}
