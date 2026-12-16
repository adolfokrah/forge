import { useCallback, useEffect, useRef, useState } from 'react'
import { CLIP_SECONDS, PACE } from '../lib/stage'

// With reduced motion the clip stands still near its end, where everything shows.
const STILL_AT = 27

/**
 * Plays a demo clip: seconds into its script (played `PACE` times slower than the script
 * says), and jumping to a moment. Restarts on `clip`. At the end it calls `onEnd` (the
 * tour moves to the next step), or loops when there is none.
 */
export function useDemoClock(
  clip: string,
  onEnd?: () => void
): { t: number; seek: (at: number) => void } {
  const [t, setT] = useState(0)
  const start = useRef(0)
  const end = useRef(onEnd)
  useEffect(() => {
    end.current = onEnd
  }, [onEnd])

  useEffect(() => {
    if (!clip) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setT(STILL_AT)
      return
    }
    start.current = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const elapsed = (now - start.current) / 1000 / PACE
      if (elapsed >= CLIP_SECONDS && end.current) {
        end.current()
        return
      }
      setT(elapsed % CLIP_SECONDS)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [clip])

  const seek = useCallback((at: number) => {
    start.current = performance.now() - at * 1000 * PACE
    setT(at)
  }, [])
  return { t, seek }
}
