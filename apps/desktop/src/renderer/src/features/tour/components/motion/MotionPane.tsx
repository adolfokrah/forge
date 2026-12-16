import { MotionBar } from '@renderer/features/motion/components/MotionBar'
import { DEMO_VIDEO } from '../../lib/motion-demo'
import { MOTION, VIDEO_SCENES, motionVideoAt } from '../../lib/motion-scene'
import { MotionFrame } from './MotionFrame'
import { NOOP } from '../../lib/noop'
import { StudioCompositions } from './StudioCompositions'
import { StudioPreview } from './StudioPreview'
import { StudioTimeline } from './StudioTimeline'

/**
 * The Motion tab with a video open, as the app shows it: its own video bar, then the
 * editor's Compositions and Preview panels over the Timeline.
 */
export function MotionPane({ t, picked }: { t: number; picked: boolean }): React.JSX.Element {
  const video = motionVideoAt(t)
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MotionBar
        videos={[DEMO_VIDEO]}
        current={DEMO_VIDEO}
        onSelect={NOOP}
        onRename={NOOP}
        onReveal={NOOP}
        onDelete={NOOP}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-1 bg-ink p-1">
        <div className="flex min-h-0 flex-1 gap-1">
          <StudioCompositions thumb={<MotionFrame v={1} width={64} />} />
          <StudioPreview v={video.v} length={MOTION.length} playing={video.playing}>
            <MotionFrame v={video.v} width={390} gold={video.gold} picked={picked} />
          </StudioPreview>
        </div>
        <StudioTimeline v={video.v} scenes={VIDEO_SCENES} length={MOTION.length} />
      </div>
    </div>
  )
}
