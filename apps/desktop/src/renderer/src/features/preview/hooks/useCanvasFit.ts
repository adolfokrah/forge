import { useEffect, useRef } from 'react'

/** The drawing canvas, kept the same size as the preview in device pixels for sharp lines. */
export function useCanvasFit(): { canvas: React.RefObject<HTMLCanvasElement | null> } {
  const canvas = useRef<HTMLCanvasElement>(null)

  // Keep the canvas the same size as the preview, in device pixels for sharp lines.
  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const fit = (): void => {
      const r = c.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      c.width = Math.round(r.width * dpr)
      c.height = Math.round(r.height * dpr)
      c.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(c)
    return () => ro.disconnect()
  }, [])

  return { canvas }
}
