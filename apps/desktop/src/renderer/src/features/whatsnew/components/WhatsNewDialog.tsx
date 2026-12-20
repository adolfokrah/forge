import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@renderer/components/ui/dialog'
import { CARD, SUBTITLE, TITLE } from '@renderer/lib/dialog-classes'
import { cn } from '@renderer/lib/cn'
import { TourStepList } from '@renderer/features/tour/components/TourStepList'
import { useWhatsNew } from '../hooks/useWhatsNew'
import { SlideArt } from './SlideArt'
import { WhatsNewFooter } from './WhatsNewFooter'

/**
 * What changed in this version, shown once after an update, shaped like the welcome tour:
 * the slides in a row above a picture of the change, Back and Next below it.
 */
export function WhatsNewDialog(): React.JSX.Element | null {
  const w = useWhatsNew()
  if (!w.release || !w.slide) return null
  return (
    <Dialog open={w.open} onOpenChange={(o) => !o && w.finish()}>
      <DialogContent className={cn(CARD, 'w-[860px] sm:max-w-[860px]')}>
        <DialogHeader className="gap-0.5 pr-8">
          <DialogTitle className={TITLE}>New in Forge {w.release.version}</DialogTitle>
          <DialogDescription className={SUBTITLE}>{w.slide.summary}</DialogDescription>
        </DialogHeader>
        <TourStepList steps={w.slides} index={w.index} played={1} onPick={w.goTo} />
        <div
          className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[12px] border border-line bg-ink"
          aria-hidden
          data-testid="whatsnew-stage"
        >
          <SlideArt id={w.slide.id} />
        </div>
        <WhatsNewFooter
          index={w.index}
          count={w.slides.length}
          isFirst={w.isFirst}
          isLast={w.isLast}
          back={w.back}
          next={w.next}
          finish={w.finish}
        />
      </DialogContent>
    </Dialog>
  )
}
