import type { ArtifactFrame } from '@shared/models'
import { CaretLeft as ChevronLeft, CaretRight as ChevronRight } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import type { View } from '../types'
import type { VersionStep } from '../lib/version-step'

/** "‹ V4/5 ›" at the right of the selected frame's title row: step through its versions. */
export function VersionStepper({
  selected,
  view,
  step,
  onStep,
  onOpen
}: {
  selected: ArtifactFrame
  view: View
  step: VersionStep
  onStep: (at: number) => void
  /** Opens the Versions list. */
  onOpen: () => void
}): React.JSX.Element {
  return (
    <div
      data-testid="version-step"
      className="absolute z-20 flex -translate-x-full -translate-y-1/2 items-center text-[12.5px] text-text-muted"
      style={{
        left: view.x + (selected.x + selected.w) * view.z,
        // The middle of the title row (FrameHead: 17px high, 23px above the frame).
        top: view.y + selected.y * view.z - 14
      }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <Button
        variant="ghost"
        size="icon-xs"
        className="size-5 text-text-faint"
        title="Older version"
        disabled={step.older === null}
        onClick={() => step.older !== null && onStep(step.older)}
      >
        <ChevronLeft />
      </Button>
      <Button
        variant="ghost"
        size="xs"
        className="h-5 px-1 text-[12.5px] font-normal tabular-nums"
        title={`Version ${step.n} of ${step.total}: see every version`}
        onClick={onOpen}
      >
        V{step.n}/{step.total}
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        className="size-5 text-text-faint"
        title="Newer version"
        disabled={step.newer === null}
        onClick={() => step.newer !== null && onStep(step.newer)}
      >
        <ChevronRight />
      </Button>
    </div>
  )
}
