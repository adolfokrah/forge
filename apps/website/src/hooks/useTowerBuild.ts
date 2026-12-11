import { useEffect, useState } from 'react'
import { BLOCKS, HOLD_BUILT_MS, HOLD_EMPTY_MS, STEP_MS } from '../content/hero-tower'

/** Steps the tower: takes it apart from the top, holds, builds it back, and starts again. */
export function useTowerBuild(): { count: number } {
  // How many blocks are in place. Starts complete so the server render shows the full tower.
  const [count, setCount] = useState(BLOCKS.length)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let n = BLOCKS.length
    let dir = -1
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      n += dir
      setCount(n)
      let wait = STEP_MS
      if (n === 0) {
        dir = 1
        wait = HOLD_EMPTY_MS
      } else if (n === BLOCKS.length) {
        dir = -1
        wait = HOLD_BUILT_MS
      }
      timer = setTimeout(tick, wait)
    }
    timer = setTimeout(tick, HOLD_BUILT_MS)
    return () => clearTimeout(timer)
  }, [])

  return { count }
}
