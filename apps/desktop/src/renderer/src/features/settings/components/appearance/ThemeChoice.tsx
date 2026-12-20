import { Check } from '@phosphor-icons/react'
import { Label } from '@renderer/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@renderer/components/ui/radio-group'
import { cn } from '@renderer/lib/cn'
import type { ThemeId } from '@renderer/lib/themes'
import { THEMES } from '../../lib/appearance'
import { DARK_ART, LIGHT_ART } from '../../lib/appearance'
import { ThemePreview } from './ThemePreview'

/** The themes: dark, light, match the system, and the palettes, each as a little Forge window. */
export function ThemeChoice({
  theme,
  onChange
}: {
  theme: ThemeId
  onChange: (theme: ThemeId) => void
}): React.JSX.Element {
  return (
    <RadioGroup
      aria-label="Theme"
      className="grid grid-cols-3 gap-3"
      value={theme}
      onValueChange={(v) => onChange(v as typeof theme)}
    >
      {THEMES.map((t) => (
        <Label
          key={t.id}
          htmlFor={`theme-${t.id}`}
          className={cn(
            'flex cursor-pointer flex-col gap-0 overflow-hidden rounded-[12px] border border-line bg-ink-2 p-0 text-[13.5px] font-normal text-text-muted transition-colors hover:border-line-strong',
            theme === t.id && 'border-paper/70 text-paper'
          )}
        >
          <RadioGroupItem id={`theme-${t.id}`} value={t.id} className="sr-only" />
          <span className="relative h-[92px] w-full overflow-hidden border-b border-line">
            {t.art ? (
              <ThemePreview art={t.art} />
            ) : (
              <>
                <span className="absolute inset-0">
                  <ThemePreview art={DARK_ART} />
                </span>
                <span className="absolute inset-0 [clip-path:polygon(55%_0,100%_0,100%_100%,45%_100%)]">
                  <ThemePreview art={LIGHT_ART} />
                </span>
              </>
            )}
          </span>
          <span className="flex w-full items-center justify-between px-3 py-[9px]">
            {t.label}
            {theme === t.id && (
              <span className="grid size-[18px] place-items-center rounded-full bg-paper text-ink">
                <Check className="size-3" weight="bold" />
              </span>
            )}
          </span>
        </Label>
      ))}
    </RadioGroup>
  )
}
