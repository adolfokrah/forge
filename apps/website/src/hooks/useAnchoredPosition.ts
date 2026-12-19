import { useLayoutEffect, useState } from 'react'

/**
 * Where to draw a floating menu under `anchor` (page coordinates for `position: fixed`),
 * kept in place while the page scrolls or resizes. Null while closed.
 */
export function useAnchoredPosition(
  anchor: React.RefObject<HTMLElement | null>,
  open: boolean
): { top: number; left: number } | null {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)

  useLayoutEffect(() => {
    if (!open) return setPos(null)
    const place = (): void => {
      const r = anchor.current?.getBoundingClientRect()
      if (r) setPos({ top: r.bottom + 8, left: r.left })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [anchor, open])

  return pos
}
