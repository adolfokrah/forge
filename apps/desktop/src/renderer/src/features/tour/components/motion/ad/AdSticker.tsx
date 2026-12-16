import { cn } from '@renderer/lib/cn'
import { easeOutBack, phase } from '../../../lib/ease'

/** A price tag or offer sticker that pops in past its size and settles, tilted, at `at`. */
export function AdSticker({
  local,
  at,
  tilt = -6,
  className,
  children
}: {
  local: number
  at: number
  tilt?: number
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  const p = phase(local, at, 0.55)
  const s = p <= 0 ? 0 : easeOutBack(p)
  return (
    <div
      className={cn('sd-ad-sticker', className)}
      style={{ transform: `rotate(${tilt}deg) scale(${s})`, opacity: p > 0 ? 1 : 0 }}
    >
      {children}
    </div>
  )
}
