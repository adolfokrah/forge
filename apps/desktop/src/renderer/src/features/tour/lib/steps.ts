// The tour's four steps, in order, and moving between them.

export type TourStepId = 'chat' | 'artifacts' | 'motion' | 'phone'

/** One step: its name and the line under it in the step list. */
export interface TourStep {
  id: TourStepId
  label: string
  summary: string
}

/** The steps, in order. */
export const TOUR_STEPS: TourStep[] = [
  {
    id: 'chat',
    label: 'Websites and web apps',
    summary: 'Describe it, and Forge builds it while you watch.'
  },
  {
    id: 'artifacts',
    label: 'Design',
    summary: 'Sketch ideas side by side, then build the one you like.'
  },
  {
    id: 'motion',
    label: 'Motion',
    summary: 'Ask for a launch video, then change it by pointing at it.'
  },
  {
    id: 'phone',
    label: 'Mobile apps',
    summary: 'Make a mobile app and try it on your own phone.'
  }
]

/** The step after `step` (or before, with `by` -1), kept inside the tour. */
export function moveStep(step: number, by: number, count: number): number {
  return Math.min(count - 1, Math.max(0, step + by))
}

/** How far into the clip, as the player shows it: "0:12 / 0:30". */
export function clipTime(t: number, length: number): string {
  const mmss = (s: number): string => {
    const whole = Math.floor(s)
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
  }
  return `${mmss(t)} / ${mmss(length)}`
}
