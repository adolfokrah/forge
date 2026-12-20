import { ThemePreview } from '@renderer/features/settings/components/appearance/ThemePreview'
import { THEMES } from '@renderer/features/settings/lib/appearance'
import { cn } from '@renderer/lib/cn'
import { useCycle } from '../../hooks/useCycle'

const NEW_THEMES = ['orca-dark', 'orca-light', 'ember', 'moss']
const SHOWN = THEMES.filter((t) => NEW_THEMES.includes(t.id) && t.art)

/** The four new themes as little Forge windows; the one being "picked" lifts and glows. */
export function ThemesArt(): React.JSX.Element {
  const on = useCycle(SHOWN.length, 1600)
  return (
    <div className="grid grid-cols-2 gap-x-7 gap-y-5">
      {SHOWN.map((t, i) => (
        <div
          key={t.id}
          className={cn(
            'flex flex-col items-center gap-2 transition-all duration-500',
            i === on ? '-translate-y-1 opacity-100' : 'opacity-55'
          )}
        >
          <div
            className={cn(
              'h-[164px] w-[272px] overflow-hidden rounded-[10px] border transition-colors duration-500',
              i === on ? 'border-paper' : 'border-line'
            )}
          >
            <div
              className="h-[100px] w-[160px] origin-top-left"
              style={{ transform: 'scale(1.7)' }}
            >
              <ThemePreview art={t.art!} />
            </div>
          </div>
          <span className="text-[13px] text-text-muted">{t.label}</span>
        </div>
      ))}
    </div>
  )
}
