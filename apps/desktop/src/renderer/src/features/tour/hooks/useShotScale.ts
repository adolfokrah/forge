import { useLayoutEffect, useRef, useState } from 'react'

/** How small a `width`-wide drawing must be to fill its box's width, kept up to date as the box resizes. */
export function useShotScale(width: number): {
  boxRef: React.RefObject<HTMLSpanElement | null>
  scale: number
} {
  const boxRef = useRef<HTMLSpanElement>(null)
  const [scale, setScale] = useState(0.3)
  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return
    const fit = (): void => setScale(box.clientWidth / width || 0.3)
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [width])
  return { boxRef, scale }
}
