import { ArrowClockwise, ArrowLeft, ArrowRight, ClockCounterClockwise } from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'
import { useCycle } from '../../hooks/useCycle'

const HISTORY = ['localhost:5173/menu', 'localhost:5173/about', 'localhost:5173/contact']

function Arrow({ children, lit }: { children: React.ReactNode; lit?: boolean }): React.JSX.Element {
  return (
    <span
      className={cn(
        'grid size-8 place-items-center rounded-[8px] transition-colors duration-300',
        lit ? 'bg-strip-on text-paper' : 'text-text-faint'
      )}
    >
      {children}
    </span>
  )
}

/**
 * Two bars from the app: the sidebar's top with Back and Forward on the right, and the
 * browser's toolbar with its address list of places visited.
 */
export function BrowserArt(): React.JSX.Element {
  const step = useCycle(4, 1500, 3)
  return (
    <div className="flex w-[660px] flex-col gap-8">
      <div className="flex items-center gap-2 rounded-[12px] border border-line bg-window px-3 py-2">
        <span className="text-[13px] font-medium text-paper">ForgeAi</span>
        <span className="flex-1" />
        <Arrow lit={step === 1}>
          <ArrowLeft className="size-4" />
        </Arrow>
        <Arrow lit={step === 2}>
          <ArrowRight className="size-4" />
        </Arrow>
      </div>
      <div className="relative">
        <div className="flex items-center gap-1 rounded-[12px] border border-line bg-ink-2 px-3 py-2">
          <Arrow>
            <ArrowLeft className="size-4" />
          </Arrow>
          <Arrow>
            <ArrowRight className="size-4" />
          </Arrow>
          <Arrow>
            <ArrowClockwise className="size-4" />
          </Arrow>
          <span
            className={cn(
              'ml-1 flex h-8 flex-1 items-center rounded-[8px] border bg-ink px-3 text-[13px] text-paper transition-colors duration-300',
              step === 3 ? 'border-paper' : 'border-line'
            )}
          >
            {step === 3 ? (
              'localhost:5173/'
            ) : (
              <span className="text-text-faint">Search or type an address</span>
            )}
          </span>
        </div>
        <div
          className={cn(
            'absolute top-[52px] right-3 left-[116px] z-10 flex flex-col rounded-[10px] border border-line bg-ink-2 p-1 shadow-(--shadow-dialog) transition-all duration-300',
            step === 3
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none -translate-y-1 opacity-0'
          )}
        >
          {HISTORY.map((h, i) => (
            <span
              key={h}
              className={cn(
                'flex items-center gap-2.5 rounded-[7px] px-2.5 py-1.5 text-[13px] text-paper',
                i === 0 && 'bg-strip-on'
              )}
            >
              <ClockCounterClockwise className="size-[15px] text-text-faint" />
              {h}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
