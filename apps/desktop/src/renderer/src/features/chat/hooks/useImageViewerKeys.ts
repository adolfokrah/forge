import { useEffect } from 'react'

/** The viewer's keys while it's open: ←/→ for the other images, + / − / 0 to zoom. */
export function useImageViewerKeys(
  open: boolean,
  on: { step: (by: number) => void; zoomBy: (f: number) => void; fit: () => void }
): void {
  const { step, zoomBy, fit } = on
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
      else if (e.key === '+' || e.key === '=') zoomBy(1.25)
      else if (e.key === '-') zoomBy(0.8)
      else if (e.key === '0') fit()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, step, zoomBy, fit])
}
