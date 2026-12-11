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
    <div className="tour-stage" ref={stageRef} aria-hidden>
      <div className="tour-clip" style={{ opacity }}>
        <div className="tour-cam" ref={camRef}>
          {children}
          <TourCursor ref={cursorRef} clicking={clicking} />
        </div>
      </div>
    </div>
  )
}
