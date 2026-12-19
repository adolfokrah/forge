import { useLayoutEffect, useState } from 'react'

/**
 * Where to draw a floating menu under `anchor` (page coordinates for `position: fixed`),
 * kept in place while the page scrolls or resizes. A menu `width` wide under a button
 * on the right half of the window lines up with its right side; it stays inside the window.
 * Null while closed.
 */
export function useAnchoredPosition(
  anchor: React.RefObject<HTMLElement | null>,
  open: boolean,
  width: number
): { top: number; left: number } | null {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)

  useLayoutEffect(() => {
    if (!open) return setPos(null)
    const place = (): void => {
      const r = anchor.current?.getBoundingClientRect()
      if (!r) return
      const vw = window.innerWidth
      const left = r.left + r.width / 2 > vw / 2 ? r.right - width : r.left
      setPos({ top: r.bottom + 8, left: Math.min(Math.max(8, left), vw - 8 - width) })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [anchor, open, width])

  return pos
}
