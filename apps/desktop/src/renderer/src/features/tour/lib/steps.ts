// The tour's three steps, in order, and moving between them.

export type TourStepId = 'chat' | 'artifacts' | 'connectors'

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
    label: 'AI chat',
    summary: 'Say what you want. Forge builds it and shows it as it goes.'
  },
  {
    id: 'artifacts',
    label: 'Artifacts',
    summary: 'Sketch ideas side by side, then build the one you like.'
  },
  {
    id: 'connectors',
    label: 'Connectors',
    summary: 'Add a database, payments or email, then just ask.'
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
