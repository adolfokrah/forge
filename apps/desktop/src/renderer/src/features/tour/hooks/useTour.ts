import { useCallback, useEffect, useState } from 'react'
import { TOURED } from '@renderer/stores/setup'
import { useUi } from '@renderer/stores/ui'
import { COMPUTER } from '@renderer/lib/osWords'
import { moveStep, tourSteps, type TourStep } from '../lib/steps'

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
  const [steps] = useState(() => tourSteps(COMPUTER))
  const [index, setIndex] = useState(0)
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
  const next = (): void => (isLast ? finish() : setIndex((i) => moveStep(i, 1, steps.length)))
  const back = (): void => setIndex((i) => moveStep(i, -1, steps.length))

  // Arrow keys move between steps, like a slideshow; Escape closes.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') finish()
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight') setIndex((i) => moveStep(i, 1, steps.length))
      if (e.key === 'ArrowLeft') setIndex((i) => moveStep(i, -1, steps.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, finish, steps.length])

  return { open, steps, step: steps[index], index, isLast, next, back, goTo: setIndex, finish }
}
