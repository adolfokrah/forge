import { useEffect, useState } from 'react'

export const WAVE_BARS = 28

/** The last few volume readings, newest last, for the wave; flat when not recording. */
export function useVoiceLevels(read: (() => number) | null): number[] {
  const [levels, setLevels] = useState<number[]>(() => Array(WAVE_BARS).fill(0))
  useEffect(() => {
    if (!read) {
      setLevels(Array(WAVE_BARS).fill(0))
      return
    }
    let last = 0
    let frame = requestAnimationFrame(function tick(now) {
      // About 20 readings a second: smooth, and light on the page.
      if (now - last > 50) {
        last = now
        const level = read()
        setLevels((all) => [...all.slice(1), level])
      }
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [read])
  return levels
}
