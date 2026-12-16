import { SCRIPTS } from '../lib/scenes'
import { CLIP_SECONDS, PACE } from '../lib/stage'
import { clipTime } from '../lib/steps'
import { chapterAt, type SceneScript } from '../lib/timeline'
import { useDemoClock } from './useDemoClock'
import { useTour } from './useTour'

/**
 * The tour and its clip: the step showing, the clip's time, how much has played, the part
 * playing now, and moving on when a clip ends.
 */
export function useTourPlayer(): ReturnType<typeof useTour> & {
  t: number
  script: SceneScript
  played: number
  chapter: string
  time: string
} {
  const tour = useTour()
  // Each clip plays once and hands over to the next step; the last one loops.
  const { t } = useDemoClock(tour.open ? tour.step.id : '', tour.isLast ? undefined : tour.next)
  const script = SCRIPTS[tour.step.id]
  return {
    ...tour,
    t,
    script,
    played: Math.min(1, t / CLIP_SECONDS),
    chapter: script.chapters[chapterAt(script.chapters, t)].label,
    // Shown in real seconds, as the clip plays.
    time: clipTime(t * PACE, CLIP_SECONDS * PACE)
  }
}
