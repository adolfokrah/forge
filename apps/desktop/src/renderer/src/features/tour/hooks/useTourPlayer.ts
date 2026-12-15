import { SCRIPTS } from '../lib/scenes'
import type { SceneScript } from '../lib/timeline'
import { useDemoClock } from './useDemoClock'
import { useTour } from './useTour'

/** The tour and its clip: the step showing, the clip's time, and moving on when a clip ends. */
export function useTourPlayer(): ReturnType<typeof useTour> & { t: number; script: SceneScript } {
  const tour = useTour()
  // Each clip plays once and hands over to the next step; the last one loops.
  const { t } = useDemoClock(tour.open ? tour.step.id : '', tour.isLast ? undefined : tour.next)
  return { ...tour, t, script: SCRIPTS[tour.step.id] }
}
