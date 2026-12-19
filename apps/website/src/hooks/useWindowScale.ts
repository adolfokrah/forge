import { useLayoutEffect, useRef, useState } from 'react'

/**
 * How much to shrink a window drawn `width` pixels wide to fit its box (never grows it).
 * On phones (a box under 640px) it keeps its full size instead, so it stays readable: the
 * box scrolls sideways (unless `fullOnPhones` is false: then it always fits).
 */
export function useWindowScale<T extends HTMLElement>(
  width: number,
  fullOnPhones = true
): { ref: React.RefObject<T | null>; scale: number } {
  const ref = useRef<T>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    const fit = (): void => {
      const w = box.clientWidth
      setScale(fullOnPhones && w < 640 ? 1 : Math.min(1, w / width))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [width, fullOnPhones])

  return { ref, scale }
}
