import { useCallback, useState } from 'react'
import { barAboveFrame, keepBarInside } from '../lib/bar-place'
import type { View } from '../types'

/** The frame bar's place: above the frame, kept inside the board as the bar and board resize. */
export function useFrameBarPlace(
  f: { x: number; y: number; w: number },
  view: View
): { setBar: (el: HTMLDivElement | null) => void; style: { left: number; top: number } } {
  const [size, setSize] = useState({ bar: 0, board: 0 })
  const setBar = useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    const measure = (): void =>
      setSize({ bar: el.offsetWidth, board: el.offsetParent?.clientWidth ?? 0 })
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    if (el.offsetParent) watch.observe(el.offsetParent)
    return () => watch.disconnect()
  }, [])
  const at = barAboveFrame(f, view)
  return { setBar, style: { left: keepBarInside(at.left, size.bar, size.board), top: at.top } }
}
