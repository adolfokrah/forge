import { useLayoutEffect, useState } from 'react'

const GAP = 8

/**
 * Where to draw a floating menu by `anchor` (page coordinates for `position: fixed`), kept
 * in place while the page scrolls or resizes. A menu `width` wide under a button on the
 * right half of the window lines up with its right side, and it stays inside the window.
 * It opens below the button, or above when there's more room there than it needs below;
 * `maxHeight` keeps it on screen (it scrolls past that). `menu` is measured once drawn.
 * Null while closed.
 */
export function useAnchoredPosition(
  anchor: React.RefObject<HTMLElement | null>,
  open: boolean,
  width: number,
  menu?: React.RefObject<HTMLElement | null>
): { top: number; left: number; maxHeight: number } | null {
  const [pos, setPos] = useState<{ top: number; left: number; maxHeight: number } | null>(null)

  useLayoutEffect(() => {
    if (!open) return setPos(null)
    const place = (): void => {
      const r = anchor.current?.getBoundingClientRect()
      if (!r) return
      const vw = window.innerWidth
      const vh = window.innerHeight
      const left = r.left + r.width / 2 > vw / 2 ? r.right - width : r.left
      const need = menu?.current?.scrollHeight ?? 0
      const below = vh - r.bottom - GAP * 2
      const above = r.top - GAP * 2
      const up = need > below && above > below
      const maxHeight = up ? above : below
      setPos({
        top: up ? r.top - GAP - Math.min(need, maxHeight) : r.bottom + GAP,
        left: Math.min(Math.max(GAP, left), vw - GAP - width),
        maxHeight
      })
    }
    place()
    // Again once the menu is drawn and can be measured.
    const frame = requestAnimationFrame(place)
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [anchor, open, width, menu])

  return pos
}
