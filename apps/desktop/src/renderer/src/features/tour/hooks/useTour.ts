import { useCallback, useEffect, useState } from 'react'
import { TOURED } from '@renderer/stores/setup'
import { useUi } from '@renderer/stores/ui'
import { moveStep, TOUR_STEPS, type TourStep } from '../lib/steps'

/** The welcome tour dialog: whether it's open, which step shows, moving between steps, closing. */
export function useTour(): {
  open: boolean
  steps: TourStep[]
  step: TourStep
  index: number
  isLast: boolean
  next: () => void
  back: () => void
  goTo: (index: number) => void
  finish: () => void
} {
  const open = useUi((s) => s.tourOpen)
  const setTourOpen = useUi((s) => s.setTourOpen)
  const [index, setIndex] = useState(0)
  const steps = TOUR_STEPS
  const isLast = index === steps.length - 1

  const finish = useCallback((): void => {
    try {
      localStorage.setItem(TOURED, '1')
    } catch {
      // storage unavailable: the tour shows again after the next Setup
    }
    setTourOpen(false)
    setIndex(0)
  }, [setTourOpen])
  const next = useCallback(
    (): void => setIndex((i) => moveStep(i, 1, steps.length)),
    [steps.length]
  )

  // Arrow keys move between steps, like a slideshow (the dialog closes on Escape).
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight') setIndex((i) => moveStep(i, 1, steps.length))
      if (e.key === 'ArrowLeft') setIndex((i) => moveStep(i, -1, steps.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, steps.length])

  const back = useCallback(
    (): void => setIndex((i) => moveStep(i, -1, steps.length)),
    [steps.length]
  )

  return { open, steps, step: steps[index], index, isLast, next, back, goTo: setIndex, finish }
}
