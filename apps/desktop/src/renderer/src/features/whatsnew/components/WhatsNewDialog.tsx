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
import { SlideStage } from './SlideStage'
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
      <DialogContent
        className={cn(CARD, 'max-h-[calc(100vh-32px)] w-[860px] overflow-y-auto sm:max-w-[860px]')}
      >
        <DialogHeader className="gap-0.5 pr-8">
          <DialogTitle className={TITLE}>New in Forge {w.release.version}</DialogTitle>
          <DialogDescription className={SUBTITLE}>{w.slide.summary}</DialogDescription>
        </DialogHeader>
        <TourStepList steps={w.slides} index={w.index} played={1} onPick={w.goTo} />
        <SlideStage key={w.slide.id} id={w.slide.id} />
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
