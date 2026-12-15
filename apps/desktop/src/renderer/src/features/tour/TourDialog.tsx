import { X } from '@phosphor-icons/react'
import logo from '@renderer/assets/logo.png'
import { Button } from '@renderer/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle
} from '@renderer/components/ui/dialog'
import { useTourPlayer } from './hooks/useTourPlayer'
import { TourStage } from './components/TourStage'
import { TourClip } from './components/TourClip'
import { TourStepList } from './components/TourStepList'
import { TourProgress } from './components/TourProgress'

/** The welcome tour: AI chat, Artifacts and Connectors, each shown in a 30-second clip. */
export function TourDialog(): React.JSX.Element {
  const { open, steps, step, index, goTo, finish, t, script } = useTourPlayer()
  return (
    <Dialog open={open} onOpenChange={(o) => !o && finish()}>
      <DialogContent
        showCloseButton={false}
        className="grid h-[500px] w-[900px] max-w-[calc(100%-2rem)] grid-cols-[300px_1fr] gap-0 overflow-hidden rounded-[18px] p-0 shadow-[0_40px_120px_-20px_var(--shade)] sm:max-w-[900px]"
      >
        <div className="flex min-h-0 flex-col gap-1.5 px-5 py-6">
          <img src={logo} alt="" width={34} height={34} className="size-[34px]" />
          <DialogTitle className="mt-3 mb-3.5 text-[20px] leading-[1.6] font-normal tracking-[-0.02em]">
            A quick look at Forge
          </DialogTitle>
          <DialogDescription className="sr-only">
            Three things Forge does, each with a short clip.
          </DialogDescription>
          <TourStepList steps={steps} index={index} onPick={goTo} />
          <div className="mt-auto flex items-center justify-between">
            <Button
              variant="ghost"
              className="h-auto p-0 text-[13px] font-normal text-text-faint hover:bg-transparent"
              onClick={finish}
            >
              Skip
            </Button>
            <Button autoFocus size="sm" className="h-[34px] px-3.5 text-[14px]" onClick={finish}>
              Start building
            </Button>
          </div>
        </div>
        <div className="relative flex min-w-0 flex-col justify-center border-l border-line bg-ink p-10">
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              title="Close (Esc)"
              className="absolute top-3 right-4 size-7 text-text-faint"
            >
              <X className="size-[18px]" />
            </Button>
          </DialogClose>
          <TourStage script={script} t={t}>
            <TourClip id={step.id} t={t} />
          </TourStage>
          <TourProgress t={t} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
