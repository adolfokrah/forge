import { useRef, useState } from 'react'

type Point = { x: number; y: number }

/**
 * Panning and zooming the homepage window's Design board: drag the canvas to move it, the
 * dock's buttons to zoom around the middle of the view. The window around the board may be
 * shrunk (CSS zoom), so pointer moves are turned into the board's own pixels.
 */
export function useBoardView(start: { pan: Point; zoom: number }): {
  pan: Point
  zoom: number
  zoomBy: (factor: number, view: { w: number; h: number }) => void
  reset: () => void
  dragging: boolean
  onPointerDown: (e: React.PointerEvent) => void
  onPointerMove: (e: React.PointerEvent) => void
  onPointerUp: (e: React.PointerEvent) => void
} {
  const [pan, setPan] = useState(start.pan)
  const [zoom, setZoom] = useState(start.zoom)
  const [dragging, setDragging] = useState(false)
  const from = useRef<{ x: number; y: number; pan: Point; moved: boolean; scale: number } | null>(null)

  const zoomBy = (factor: number, view: { w: number; h: number }): void => {
    const next = Math.min(0.6, Math.max(0.08, zoom * factor))
    const cx = view.w / 2
    const cy = view.h / 2
    setPan({ x: cx - ((cx - pan.x) * next) / zoom, y: cy - ((cy - pan.y) * next) / zoom })
    setZoom(next)
  }

  return {
    pan,
    zoom,
    zoomBy,
    reset: () => {
      setPan(start.pan)
      setZoom(start.zoom)
    },
    dragging,
    onPointerDown: (e) => {
      if (e.button !== 0) return
      const el = e.currentTarget as HTMLElement
      // How much the window is shrunk: its size on screen over its own size.
      const scale = el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1
      from.current = { x: e.clientX, y: e.clientY, pan, moved: false, scale: scale || 1 }
    },
    onPointerMove: (e) => {
      const f = from.current
      if (!f) return
      const dx = e.clientX - f.x
      const dy = e.clientY - f.y
      if (!f.moved && Math.hypot(dx, dy) < 4) return
      if (!f.moved) {
        f.moved = true
        setDragging(true)
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      }
      setPan({ x: f.pan.x + dx / f.scale, y: f.pan.y + dy / f.scale })
    },
    onPointerUp: () => {
      from.current = null
      setDragging(false)
    }
  }
}
