import { cn } from '@renderer/lib/cn'
import { useCycle } from '../../hooks/useCycle'

/** A tiny window: a sidebar and two panels, flat against each other or rounded and apart. */
function MiniWindow({ flat, on }: { flat: boolean; on: boolean }): React.JSX.Element {
  const card = flat ? 'border-l border-line' : 'rounded-[10px] border border-line'
  return (
    <div
      className={cn(
        'flex h-[240px] w-[330px] overflow-hidden rounded-[12px] border bg-window transition-colors duration-500',
        on ? 'border-paper' : 'border-line'
      )}
    >
      <div className="flex w-[78px] flex-col gap-2 p-3">
        <i className="h-[7px] w-[60%] rounded-full bg-text-muted/60" />
        <i className="h-[6px] w-[85%] rounded-full bg-text-faint/40" />
        <i className="h-[6px] w-[70%] rounded-full bg-text-faint/40" />
        <i className="h-[6px] w-[78%] rounded-full bg-text-faint/40" />
      </div>
      <div className={cn('flex min-w-0 flex-1', flat ? 'p-0' : 'gap-1.5 p-1.5 pl-0')}>
        <div className={cn('flex w-[46%] flex-col gap-2 bg-ink-2 p-3', card)}>
          <i className="ml-auto h-[16px] w-[70%] rounded-[8px] bg-bubble" />
          <i className="h-[6px] w-[90%] rounded-full bg-text-faint/40" />
          <i className="h-[6px] w-[65%] rounded-full bg-text-faint/40" />
          <i className="mt-auto h-[22px] w-full rounded-[8px] border border-line bg-composer" />
        </div>
        <div className={cn('flex flex-1 flex-col gap-2 bg-ink p-3', card)}>
          <i className="h-[8px] w-[55%] rounded-full bg-text-faint/40" />
          <i className="mt-1 h-[70px] w-full rounded-[6px] bg-ink-3" />
          <i className="h-[6px] w-[80%] rounded-full bg-text-faint/40" />
        </div>
      </div>
    </div>
  )
}

/** Rounded and flat panels side by side, with a switch that flips between them. */
export function PanelsArt(): React.JSX.Element {
  const on = useCycle(2, 2000, 1)
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-8">
        <MiniWindow flat={false} on={on === 0} />
        <MiniWindow flat on={on === 1} />
      </div>
      <div className="flex gap-0.5 rounded-[9px] border border-line bg-strip p-[2px] text-[13px]">
        {['Rounded', 'Flat'].map((label, i) => (
          <span
            key={label}
            className={cn(
              'rounded-[7px] px-4 py-1 transition-colors duration-300',
              i === on ? 'bg-strip-on text-paper' : 'text-text-muted'
            )}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}
