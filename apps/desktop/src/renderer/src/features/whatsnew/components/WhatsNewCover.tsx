import { ThemePreview } from '@renderer/features/settings/components/appearance/ThemePreview'
import { THEMES } from '@renderer/features/settings/lib/appearance'
import { cn } from '@renderer/lib/cn'

// Orca Dark in front, Orca Light and Ember fanned behind it.
const FAN = [
  { id: 'ember', pose: '-translate-x-[62px] -translate-y-[46%] -rotate-[9deg] scale-[0.82]' },
  { id: 'orca-light', pose: 'translate-x-[62px] -translate-y-[46%] rotate-[9deg] scale-[0.82]' },
  { id: 'orca-dark', pose: '-translate-y-[42%] scale-[0.98] z-[2]' }
]

/** The sidebar card's picture: the new themes as little windows fanned out on a soft glow. */
export function WhatsNewCover(): React.JSX.Element {
  return (
    <span
      aria-hidden
      className="relative block aspect-[16/10] w-full overflow-hidden rounded-[8px] border border-line"
      style={{
        background:
          'radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--brand) 28%, var(--ink)) 0%, var(--ink) 70%)'
      }}
    >
      {FAN.map(({ id, pose }) => {
        const art = THEMES.find((t) => t.id === id)?.art
        return (
          art && (
            <span
              key={id}
              className={cn(
                'absolute top-1/2 left-1/2 -ml-20 block h-[100px] w-[160px] origin-bottom overflow-hidden rounded-[6px] border border-white/10 shadow-[0_8px_22px_rgba(0,0,0,0.45)]',
                pose
              )}
            >
              <ThemePreview art={art} />
            </span>
          )
        )
      })}
    </span>
  )
}
