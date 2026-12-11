import type { ArtifactFrame } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import type { View } from '../types'
import type { VersionStep } from '../lib/version-step'

/** "‹ V4/5 ›" on the selected frame's name row, at its right: step through its versions. */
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
  /** Opens the Versions sheet. */
  onOpen: () => void
}): React.JSX.Element {
  return (
    <div
      className="art-versions-step"
      style={{
        left: view.x + (selected.x + selected.w) * view.z,
        // The middle of the name row (FrameHead: 22px high, 26px above the frame).
        top: view.y + selected.y * view.z - 15
      }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className="icon-btn"
        title="Older version"
        disabled={step.older === null}
        onClick={() => step.older !== null && onStep(step.older)}
      >
        <Icon name="chevron-left" />
      </button>
      <button
        type="button"
        className="art-versions-label"
        title={`Version ${step.n} of ${step.total}: see every version`}
        onClick={onOpen}
      >
        V{step.n}/{step.total}
      </button>
      <button
        type="button"
        className="icon-btn"
        title="Newer version"
        disabled={step.newer === null}
        onClick={() => step.newer !== null && onStep(step.newer)}
      >
        <Icon name="chevron-right" />
      </button>
    </div>
  )
}
