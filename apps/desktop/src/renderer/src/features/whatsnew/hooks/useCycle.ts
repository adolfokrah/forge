import { useEffect, useState } from 'react'

/**
 * A step that counts 0, 1, 2… and starts over, every `ms`: what a slide's picture uses to move
 * on its own. With reduced motion it stays on `still` (the step that shows the most).
 */
export function useCycle(count: number, ms = 1800, still = 0): number {
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setStep((s) => (s + 1) % count), ms)
    return () => window.clearInterval(id)
  }, [count, ms])
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? still : step
}
