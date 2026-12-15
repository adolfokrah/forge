import { Check } from '@phosphor-icons/react'
import type { FigmaScreen } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { screenSize } from '../lib/figma-screens'

/** One screen in the Figma picker (.fs): its picture with a tick, its name and size. */
export function FigmaScreenCard({
  screen: s,
  thumb,
  picked,
  onToggle
}: {
  screen: FigmaScreen
  /** undefined while loading, null when there is no picture. */
  thumb: string | null | undefined
  picked: boolean
  onToggle: () => void
}): React.JSX.Element {
  return (
    <Button
      variant="ghost"
      data-testid="figma-screen"
      aria-pressed={picked}
      title={[s.page, s.name, s.hint && `“${s.hint}”`].filter(Boolean).join(' · ')}
      onClick={onToggle}
      className="block h-auto min-w-0 rounded-none p-0 text-left font-normal whitespace-normal hover:bg-transparent"
    >
      <span
        className={cn(
          'relative grid h-[104px] place-items-center overflow-hidden rounded-[9px] border border-line bg-ink-3 text-text-faint',
          picked && 'outline-2 outline-offset-1 outline-paper'
        )}
      >
        {thumb ? (
          <img src={thumb} alt="" className="size-full object-cover object-top" />
        ) : thumb === undefined ? (
          <Spinner />
        ) : (
          <Icon name="symbol-color" className="size-4" />
        )}
        <span
          className={cn(
            'absolute top-[7px] right-[7px] grid size-5 place-items-center rounded-full',
            picked ? 'bg-paper text-ink' : 'border-[1.5px] border-paper bg-ink/50'
          )}
        >
          {picked && <Check className="size-3" weight="bold" />}
        </span>
      </span>
      <b className="mt-[7px] block truncate text-[13.5px] font-medium text-paper">{s.name}</b>
      <small className="block truncate text-[12px] text-text-faint">{screenSize(s)}</small>
    </Button>
  )
}
