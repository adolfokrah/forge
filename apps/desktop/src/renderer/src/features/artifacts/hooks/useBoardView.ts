import { useEffect, useRef, useState } from 'react'
import type { ArtifactFrame } from '@shared/models'
import type { View } from '../types'

/** The board's view: fit, zoom, pan, and points on screen in board or frame pixels. */
export function useBoardView({ shown }: { shown: ArtifactFrame[] }): {
  board: React.RefObject<HTMLDivElement | null>
  view: View
  setView: React.Dispatch<React.SetStateAction<View>>
  viewNow: React.RefObject<View>
  fit: (list?: ArtifactFrame[]) => void
  zoomAt: (factor: number, cx?: number, cy?: number) => void
  toBoard: (e: { clientX: number; clientY: number }) => { x: number; y: number }
  framePoint: (f: ArtifactFrame, e: { clientX: number; clientY: number }) => [number, number]
} {
  const board = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<View>({ x: 60, y: 80, z: 0.35 })

  /* ---------- view: fit, zoom, pan ---------- */
  const fit = (list = shown): void => {
    const el = board.current
    const r = el?.getBoundingClientRect()
    if (!el || !r || !list.length) return
    // The pane is still opening (a project opens on Design): fit once it has its size,
    // or the frames are fitted into nothing and end up under the chat.
    if (r.width < 200 || r.height < 200) {
      const sized = new ResizeObserver(() => {
        const now = el.getBoundingClientRect()
        if (now.width < 200 || now.height < 200) return
        sized.disconnect()
        fit(list)
      })
      sized.observe(el)
      return
    }
    const x0 = Math.min(...list.map((f) => f.x)),
      y0 = Math.min(...list.map((f) => f.y))
    const x1 = Math.max(...list.map((f) => f.x + f.w)),
      y1 = Math.max(...list.map((f) => f.y + f.h))
    const z = Math.min(
      1,
      Math.max(0.05, Math.min((r.width - 160) / (x1 - x0), (r.height - 200) / (y1 - y0)))
    )
    setView({
      z,
      x: (r.width - (x1 - x0) * z) / 2 - x0 * z,
      y: (r.height - (y1 - y0) * z) / 2 - y0 * z + 10
    })
  }

  const zoomAt = (factor: number, cx?: number, cy?: number): void => {
    const r = board.current?.getBoundingClientRect()
    if (!r) return
    const px = cx ?? r.width / 2,
      py = cy ?? r.height / 2
    setView((v) => {
      const z = Math.min(2, Math.max(0.05, v.z * factor))
      return { z, x: px - ((px - v.x) * z) / v.z, y: py - ((py - v.y) * z) / v.z }
    })
  }
  // Pinch or Cmd/Ctrl + scroll zooms; plain scrolling moves around.
  useEffect(() => {
    const el = board.current
    if (!el) return
    const onWheel = (e: WheelEvent): void => {
      // Panels over the board (Images, notes) scroll themselves.
      if ((e.target as HTMLElement).closest('[data-board-panel]')) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      if (e.ctrlKey || e.metaKey)
        zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top)
      else setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  /** A point on screen, in board pixels. */
  const toBoard = (e: { clientX: number; clientY: number }): { x: number; y: number } => {
    const r = board.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left - view.x) / view.z, y: (e.clientY - r.top - view.y) / view.z }
  }
  /** A point on screen, in a frame's own pixels. */
  const framePoint = (
    f: ArtifactFrame,
    e: { clientX: number; clientY: number }
  ): [number, number] => {
    const r = board.current!.getBoundingClientRect()
    return [
      Math.round((e.clientX - r.left - view.x) / view.z - f.x),
      Math.round((e.clientY - r.top - view.y) / view.z - f.y)
    ]
  }

  // The view as it is now, for callbacks that outlive a render.
  const viewNow = useRef(view)
  useEffect(() => {
    viewNow.current = view
  })
  return { board, view, setView, viewNow, fit, zoomAt, toBoard, framePoint }
}
