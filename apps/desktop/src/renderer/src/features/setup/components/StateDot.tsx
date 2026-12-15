import { Check } from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'

/** A Setup row's state: ready (green tick), missing (an empty ring) or busy (a turning ring). */
export function StateDot({ state }: { state: 'ok' | 'missing' | 'busy' }): React.JSX.Element {
  return (
    <span
      aria-label={state === 'ok' ? 'Ready' : state === 'busy' ? 'Working' : 'Not ready'}
      className={cn(
        'grid size-[22px] shrink-0 place-items-center rounded-full text-[12px] font-bold',
        state === 'ok' && 'bg-brand text-on-brand',
        state === 'missing' && 'border-[1.5px] border-paper',
        state === 'busy' && 'animate-spin border-2 border-line border-t-paper'
      )}
    >
      {state === 'ok' && <Check className="size-[13px]" weight="bold" />}
    </span>
  )
}
