import { useLayoutEffect, useRef, useState } from 'react'

/**
 * How much to shrink something drawn `width` pixels wide so it fits its box: never grows
 * it, never below `min` (past that it overflows the box instead). Measured on the
 * returned ref and kept up to date as the box resizes.
 */
export function useFitScale<T extends HTMLElement>(
  width: number,
  min = 0
): { ref: React.RefObject<T | null>; scale: number } {
  const ref = useRef<T>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    const fit = (): void => setScale(Math.max(min, Math.min(1, box.clientWidth / width)))
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [width, min])

  return { ref, scale }
}
