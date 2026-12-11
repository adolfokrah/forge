import { useCallback, useEffect, useRef, useState } from 'react'
import { CLIP_SECONDS } from '../lib/stage'

// With reduced motion the clip stands still near its end, where everything shows.
const STILL_AT = 27

/** Plays a demo clip: seconds into it (looping), and jumping to a moment. Restarts on `clip`. */
export function useDemoClock(clip: string): { t: number; seek: (at: number) => void } {
  const [t, setT] = useState(0)
  const start = useRef(0)

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setT(STILL_AT)
      return
    }
    start.current = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      setT(((now - start.current) / 1000) % CLIP_SECONDS)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [clip])

  const seek = useCallback((at: number) => {
    start.current = performance.now() - at * 1000
    setT(at)
  }, [])
  return { t, seek }
}
