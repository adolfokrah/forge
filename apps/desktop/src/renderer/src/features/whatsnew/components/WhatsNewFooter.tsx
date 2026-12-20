import { Button } from '@renderer/components/ui/button'
import { DialogFooter } from '@renderer/components/ui/dialog'
import { FOOTER, PRIMARY, SECONDARY } from '@renderer/lib/dialog-classes'
import { cn } from '@renderer/lib/cn'

/** The footer: which slide this is on the left, then Back and the one main button. */
export function WhatsNewFooter({
  index,
  count,
  isFirst,
  isLast,
  back,
  next,
  finish
}: {
  index: number
  count: number
  isFirst: boolean
  isLast: boolean
  back: () => void
  next: () => void
  finish: () => void
}): React.JSX.Element {
  return (
    <DialogFooter className={cn(FOOTER, 'sm:justify-end')}>
      <span className="mr-auto text-[13px] text-text-faint tabular-nums">
        {index + 1} of {count}
      </span>
      <Button variant="outline" size="sm" className={SECONDARY} disabled={isFirst} onClick={back}>
        Back
      </Button>
      <Button size="sm" className={PRIMARY} autoFocus onClick={isLast ? finish : next}>
        {isLast ? 'Got it' : 'Next'}
      </Button>
    </DialogFooter>
  )
}
