import {
  ArrowsOut,
  Monitor,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  SpeakerHigh
} from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'
import { MOTION } from '../../lib/motion-scene'
import { STUDIO_SCRUB } from '../../lib/studio-classes'
import { studioTime } from '../../lib/studio-time'
import { MotionFrame } from './MotionFrame'
import { StudioPanel } from './StudioPanel'

/** The editor's Preview panel: the video, its scrubber, the time and the transport. */
export function StudioPreview({
  v,
  playing,
  gold,
  picked
}: {
  v: number
  playing: boolean
  gold: boolean
  picked: boolean
}): React.JSX.Element {
  const Glyph = playing ? Pause : Play
  const at = v / MOTION.length
  return (
    <StudioPanel Glyph={Monitor} title="Preview" className="min-w-0 flex-1">
      <div className="flex min-h-0 flex-1 flex-col bg-ink p-2">
        <div className="grid min-h-0 flex-1 place-items-center" data-tour="motion-player">
          <span className="overflow-hidden border border-[#2a2a30]">
            <MotionFrame v={v} width={390} gold={gold} picked={picked} />
          </span>
        </div>
        <div className="mt-2 flex flex-col gap-1.5 rounded-[6px] bg-ink-2 px-2.5 py-2">
          <div className={cn('relative h-[3px] rounded-full', STUDIO_SCRUB)}>
            <span
              className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper"
              style={{ left: `${at * 100}%` }}
            />
          </div>
          <div className="flex items-center text-text-faint">
            <span className="w-[120px] font-mono text-[10.5px] text-paper">
              {studioTime(v)} <span className="text-text-faint">/ {studioTime(MOTION.length)}</span>
            </span>
            <span className="flex flex-1 items-center justify-center gap-2.5">
              <SkipBack className="size-3" weight="fill" />
              <span className="grid size-6 place-items-center rounded-full bg-paper text-ink">
                <Glyph className="size-3" weight="fill" />
              </span>
              <SkipForward className="size-3" weight="fill" />
            </span>
            <span className="flex w-[120px] items-center justify-end gap-2.5 text-[10.5px]">
              <SpeakerHigh className="size-3" />
              1x
              <Repeat className="size-3" />
              <ArrowsOut className="size-3" />
            </span>
          </div>
        </div>
      </div>
    </StudioPanel>
  )
}
