import { useLayoutEffect, useRef, useState } from 'react'

/** The window's size on phones: a little smaller than real, still easy to read. */
const PHONE_SCALE = 0.75

/**
 * How much to shrink a window drawn `width` pixels wide to fit its box (never grows it).
 * On phones (a box under 640px) it stays readable instead, at PHONE_SCALE: the box
 * scrolls sideways (unless `fullOnPhones` is false: then it always fits).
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
      setScale(fullOnPhones && w < 640 ? PHONE_SCALE : Math.min(1, w / width))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [width, fullOnPhones])

  return { ref, scale }
}
