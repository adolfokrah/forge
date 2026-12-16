import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@renderer/components/ui/dialog'
import { CARD, SUBTITLE, TITLE } from '@renderer/lib/dialog-classes'
import { cn } from '@renderer/lib/cn'
import { useTourPlayer } from './hooks/useTourPlayer'
import { TourStage } from './components/TourStage'
import { TourClip } from './components/TourClip'
import { TourStepList } from './components/TourStepList'
import { TourFooter } from './components/TourFooter'

/**
 * The welcome tour: websites and web apps, Design, Motion and mobile apps, each a short clip of the
 * app. The steps sit above the clip; Back and Next (Start building at the end) below it.
 */
export function TourDialog(): React.JSX.Element {
  const p = useTourPlayer()
  return (
    <Dialog open={p.open} onOpenChange={(o) => !o && p.finish()}>
      <DialogContent className={cn(CARD, 'w-[860px] sm:max-w-[860px]')}>
        <DialogHeader className="gap-0.5 pr-8">
          <DialogTitle className={TITLE}>A quick look at Forge</DialogTitle>
          <DialogDescription className={SUBTITLE}>{p.step.summary}</DialogDescription>
        </DialogHeader>
        <TourStepList steps={p.steps} index={p.index} played={p.played} onPick={p.goTo} />
        <TourStage script={p.script} t={p.t}>
          <TourClip id={p.step.id} t={p.t} />
        </TourStage>
        <TourFooter
          chapter={p.chapter}
          time={p.time}
          isFirst={p.index === 0}
          isLast={p.isLast}
          back={p.back}
          next={p.next}
          finish={p.finish}
        />
      </DialogContent>
    </Dialog>
  )
}
