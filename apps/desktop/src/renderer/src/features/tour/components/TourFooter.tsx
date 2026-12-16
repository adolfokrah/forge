import { Button } from '@renderer/components/ui/button'
import { DialogFooter } from '@renderer/components/ui/dialog'
import { FOOTER, PRIMARY, SECONDARY } from '@renderer/lib/dialog-classes'
import { cn } from '@renderer/lib/cn'

/** The tour's footer: what the clip shows now on the left, then Back and the one main button. */
export function TourFooter({
  chapter,
  time,
  isFirst,
  isLast,
  back,
  next,
  finish
}: {
  /** The part of the clip playing ("Watch it build"). */
  chapter: string
  /** "0:12 / 0:30". */
  time: string
  isFirst: boolean
  isLast: boolean
  back: () => void
  next: () => void
  finish: () => void
}): React.JSX.Element {
  return (
    <DialogFooter className={cn(FOOTER, 'sm:justify-end')}>
      <span className="mr-auto flex min-w-0 items-center gap-2 text-[13px] text-text-muted">
        <span className="truncate">{chapter}</span>
        <span className="text-text-faint tabular-nums">{time}</span>
      </span>
      <Button variant="outline" size="sm" className={SECONDARY} disabled={isFirst} onClick={back}>
        Back
      </Button>
      <Button size="sm" className={PRIMARY} autoFocus onClick={isLast ? finish : next}>
        {isLast ? 'Start building' : 'Next'}
      </Button>
    </DialogFooter>
  )
}
