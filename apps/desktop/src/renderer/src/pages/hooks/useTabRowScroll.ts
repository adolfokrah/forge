import { useEffect, useRef } from 'react'

/**
 * The pane's tab row when its tabs don't all fit: it scrolls sideways (trackpad, or a
 * mouse wheel turned into sideways scrolling), and the tab showing is kept in view.
 */
export function useTabRowScroll(showing: string): React.RefObject<HTMLDivElement | null> {
  const row = useRef<HTMLDivElement>(null)

  // A mouse wheel scrolls up and down: here that moves the row sideways.
  useEffect(() => {
    const el = row.current
    if (!el) return
    const onWheel = (e: WheelEvent): void => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      el.scrollLeft += e.deltaY
      e.preventDefault()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // The tab showing scrolls into view when it changes (a new tab joins at the end).
  useEffect(() => {
    const t = setTimeout(
      () =>
        row.current
          ?.querySelector('[data-on="true"]')
          ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }),
      0
    )
    return () => clearTimeout(t)
  }, [showing])

  return row
}
