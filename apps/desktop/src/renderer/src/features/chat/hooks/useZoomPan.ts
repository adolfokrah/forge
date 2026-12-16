import { useState } from 'react'
import { fitScale, zoomAround, type ZoomView } from '../lib/zoom'

/** The image viewer's zoom and pan: wheel or pinch to zoom at the pointer, drag to move. */
export function useZoomPan(): {
  view: ZoomView
  /** The scale that fits the whole image. */
  fit: number
  setBox: (el: HTMLDivElement | null) => void
  onImageLoad: React.ReactEventHandler<HTMLImageElement>
  onWheel: (e: React.WheelEvent) => void
  onPointerDown: (e: React.PointerEvent) => void
  onPointerMove: (e: React.PointerEvent) => void
  onPointerUp: (e: React.PointerEvent) => void
  onDoubleClick: (e: React.MouseEvent) => void
  zoomBy: (factor: number) => void
  fitToView: () => void
  actualSize: () => void
  dragging: boolean
} {
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  const [natural, setNatural] = useState({ w: 0, h: 0 })
  const [view, setView] = useState<ZoomView>({ scale: 1, x: 0, y: 0 })
  const [drag, setDrag] = useState<{ x: number; y: number; vx: number; vy: number } | null>(null)

  const boxSize = (): { w: number; h: number } => {
    const r = box?.getBoundingClientRect()
    return { w: (r?.width ?? 0) - 48, h: (r?.height ?? 0) - 48 }
  }
  const fit = fitScale(natural, boxSize())
  // A pointer position as an offset from the view's centre.
  const fromCentre = (e: { clientX: number; clientY: number }): { x: number; y: number } => {
    const r = box?.getBoundingClientRect()
    if (!r) return { x: 0, y: 0 }
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }
  }
  const fitToView = (): void => setView({ scale: fit, x: 0, y: 0 })

  return {
    view,
    fit,
    setBox,
    onImageLoad: (e) => {
      const img = e.currentTarget
      const size = { w: img.naturalWidth, h: img.naturalHeight }
      setNatural(size)
      setView({ scale: fitScale(size, boxSize()), x: 0, y: 0 })
    },
    onWheel: (e) => {
      // A trackpad pinch arrives as a wheel with Ctrl held; ⌘ + wheel zooms too.
      if (e.ctrlKey || e.metaKey) {
        setView((v) => zoomAround(v, Math.exp(-e.deltaY * 0.01), fromCentre(e)))
      } else if (view.scale > fit) {
        setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }))
      }
    },
    onPointerDown: (e) => {
      // The Previous / Next buttons sit over the image: their clicks aren't drags.
      if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return
      e.currentTarget.setPointerCapture(e.pointerId)
      setDrag({ x: e.clientX, y: e.clientY, vx: view.x, vy: view.y })
    },
    onPointerMove: (e) => {
      if (!drag) return
      setView((v) => ({ ...v, x: drag.vx + e.clientX - drag.x, y: drag.vy + e.clientY - drag.y }))
    },
    onPointerUp: () => setDrag(null),
    onDoubleClick: (e) => {
      // Fit ↔ 100% at the spot double-clicked.
      if (Math.abs(view.scale - fit) < 0.01 && fit < 1)
        setView((v) => zoomAround(v, 1 / v.scale, fromCentre(e)))
      else fitToView()
    },
    zoomBy: (factor) => setView((v) => zoomAround(v, factor, { x: 0, y: 0 })),
    fitToView,
    actualSize: () => setView({ scale: 1, x: 0, y: 0 }),
    dragging: !!drag
  }
}
