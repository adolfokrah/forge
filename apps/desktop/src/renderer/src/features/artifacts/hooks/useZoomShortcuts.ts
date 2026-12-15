import { useEffect } from 'react'
import { IS_MAC } from '@renderer/lib/osWords'
import { zoomKey } from '../lib/zoom-keys'

/** The board's zoom keys: ⌘= / ⌘+ in, ⌘- out, ⌘0 to 100%, Shift+1 fit (Ctrl on Windows and Linux). */
export function useZoomShortcuts({
  active,
  zoom,
  zoomAt,
  fit
}: {
  active: boolean
  /** The zoom now (1 is 100%). */
  zoom: number
  zoomAt: (factor: number) => void
  fit: () => void
}): void {
  useEffect(() => {
    if (!active) return
    const down = (e: KeyboardEvent): void => {
      const typing = (e.target as HTMLElement).closest('input, textarea, [contenteditable]')
      if (typing) return
      const k = zoomKey(e, IS_MAC)
      if (!k) return
      // The board zooms, not the whole window.
      e.preventDefault()
      if (k === 'in') zoomAt(1.25)
      else if (k === 'out') zoomAt(0.8)
      else if (k === 'reset') zoomAt(1 / zoom)
      else fit()
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  })
}
