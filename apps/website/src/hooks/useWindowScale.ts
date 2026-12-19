import { useLayoutEffect, useRef, useState } from 'react'

/**
 * How much to shrink a window drawn `width` pixels wide to fit its box (never grows it).
 * On phones (a box under 640px) it stays readable instead: about half of it shows, and
 * the rest runs off the right edge (unless `halfOnPhones` is false: then it always fits).
 */
export function useWindowScale<T extends HTMLElement>(
  width: number,
  halfOnPhones = true
): { ref: React.RefObject<T | null>; scale: number } {
  const ref = useRef<T>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    const fit = (): void => {
      const w = box.clientWidth
      setScale(Math.min(1, (halfOnPhones && w < 640 ? w * 1.9 : w) / width))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [width, halfOnPhones])

  return { ref, scale }
}
