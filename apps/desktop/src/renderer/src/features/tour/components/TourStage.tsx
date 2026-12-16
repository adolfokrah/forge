import { useStageCamera } from '../hooks/useStageCamera'
import { useClipState } from '../hooks/useClipState'
import type { SceneScript } from '../lib/timeline'
import { TourCursor } from './TourCursor'

/** The clip's screen: the pretend window, zoomed and pointed at like a screen recording. */
export function TourStage({
  script,
  t,
  children
}: {
  script: SceneScript
  t: number
  children: React.ReactNode
}): React.JSX.Element {
  const { stageRef, camRef, cursorRef } = useStageCamera(script, t)
  const { opacity, clicking } = useClipState(script, t)

  return (
    <div
      className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[12px] border border-line bg-ink"
      ref={stageRef}
      aria-hidden
      data-testid="tour-stage"
    >
      <div className="absolute inset-0" style={{ opacity }}>
        <div
          className="pointer-events-none absolute top-0 left-0 h-[800px] w-[1280px] origin-top-left will-change-transform"
          ref={camRef}
        >
          {children}
          <TourCursor ref={cursorRef} clicking={clicking} />
        </div>
      </div>
    </div>
  )
}
