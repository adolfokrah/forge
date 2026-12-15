import { useEffect, useRef } from 'react'
import type { ArtifactFrame, ArtifactNote, Artifacts } from '@shared/models'
import { queryClient } from '@renderer/lib/query'
import { artifactsApi, saveFrame } from '@renderer/queries/artifacts'
import type { Drag, Edge, NoteAt, Rect, Sizing, View } from '../types'

/** Dragging: the board, a frame, several frames, a selection box, a frame's side or a note. */
export function useFrameDrag({
  projectId,
  page,
  frames,
  shown,
  heights,
  view,
  setView,
  toBoard,
  setSelIds,
  setError,
  moveToPage,
  setBox,
  moving,
  setMoving,
  setDragging,
  noteAtRef,
  setNoteAt,
  sizingRef,
  setSizing,
  openNote
}: {
  projectId: string
  page: string
  frames: ArtifactFrame[]
  shown: ArtifactFrame[]
  heights: Record<string, number>
  view: View
  setView: React.Dispatch<React.SetStateAction<View>>
  toBoard: (e: { clientX: number; clientY: number }) => { x: number; y: number }
  setSelIds: (ids: string[]) => void
  setError: (error: string | null) => void
  moveToPage: (ids: string[], to: string) => Promise<void>
  setBox: (b: Rect | null) => void
  moving: Record<string, { x: number; y: number }>
  setMoving: (m: Record<string, { x: number; y: number }>) => void
  setDragging: (on: boolean) => void
  noteAtRef: React.RefObject<NoteAt | null>
  setNoteAt: (v: NoteAt | null) => void
  sizingRef: React.RefObject<Sizing | null>
  setSizing: (v: Sizing | null) => void
  /** A note pressed and let go without moving it: open it to read or change it. */
  openNote: (f: ArtifactFrame, n: ArtifactNote) => void
}): {
  startMove: (ids: string[], e: React.MouseEvent) => void
  startBox: (e: React.MouseEvent, keep: string[]) => void
  startPan: (e: React.MouseEvent) => void
  startResize: (f: ArtifactFrame, edge: Edge, e: React.MouseEvent) => void
  fitPageAgain: (f: ArtifactFrame, edge: Edge, e: React.MouseEvent) => void
  startNoteDrag: (f: ArtifactFrame, n: ArtifactNote, e: React.MouseEvent) => void
} {
  // Set below (it needs state declared later); the drag handler calls it on drop.
  const moveToPageRef = useRef<(ids: string[], to: string) => Promise<void>>(async () => undefined)
  const openNoteRef = useRef(openNote)
  /* ---------- dragging: the board, a frame, several frames, or a selection box ---------- */
  const drag = useRef<Drag | null>(null)
  useEffect(() => {
    const move = (e: MouseEvent): void => {
      const d = drag.current
      if (!d) return
      if (d.kind === 'pan') {
        setView((v) => ({ ...v, x: d.vx + e.clientX - d.x, y: d.vy + e.clientY - d.y }))
        return
      }
      if (d.kind === 'note') {
        const f = shown.find((x) => x.id === d.frame)
        if (!f) return
        // Stays inside its frame.
        setNoteAt({
          id: d.id,
          x: Math.round(Math.min(f.w - 12, Math.max(0, d.nx + (e.clientX - d.x) / view.z))),
          y: Math.round(Math.min(f.h - 12, Math.max(0, d.ny + (e.clientY - d.y) / view.z)))
        })
        return
      }
      if (d.kind === 'size') {
        const dx = (e.clientX - d.x) / view.z,
          dy = (e.clientY - d.y) / view.z
        const clampW = (w: number): number => Math.round(Math.min(2560, Math.max(320, w)))
        const clampH = (h: number): number => Math.round(Math.min(20000, Math.max(160, h)))
        let { fx: x, fy: y, w, h } = d
        // Dragging the left or top side moves that side: the opposite one stays put.
        if (d.edge.includes('r')) w = clampW(d.w + dx)
        if (d.edge.includes('l')) {
          w = clampW(d.w - dx)
          x = d.fx + d.w - w
        }
        if (d.edge.includes('b')) h = clampH(d.h + dy)
        if (d.edge.includes('t')) {
          h = clampH(d.h - dy)
          y = d.fy + d.h - h
        }
        setSizing({ id: d.id, x: Math.round(x), y: Math.round(y), w, h })
        return
      }
      if (d.kind === 'box') {
        const at = toBoard(e)
        const b = {
          x: Math.min(d.x, at.x),
          y: Math.min(d.y, at.y),
          w: Math.abs(at.x - d.x),
          h: Math.abs(at.y - d.y)
        }
        setBox(b)
        // Every frame the box touches, added to what was selected with Shift.
        const inBox = shown
          .filter((f) => f.x < b.x + b.w && f.x + f.w > b.x && f.y < b.y + b.h && f.y + f.h > b.y)
          .map((f) => f.id)
        setSelIds([...new Set([...d.base, ...inBox])])
        return
      }
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return
      d.moved = true
      const dx = (e.clientX - d.x) / view.z,
        dy = (e.clientY - d.y) / view.z
      setMoving(
        Object.fromEntries(d.ids.map((id) => [id, { x: d.from[id].x + dx, y: d.from[id].y + dy }]))
      )
    }
    const up = (e?: MouseEvent): void => {
      const d = drag.current
      drag.current = null
      setDragging(false)
      setBox(null)
      // Frames dropped on a page in the page list move to that page.
      const target =
        d?.kind === 'move' && d.moved && e
          ? (document
              .elementFromPoint(e.clientX, e.clientY)
              ?.closest('[data-page-id]') as HTMLElement | null)
          : null
      if (target?.dataset.pageId && target.dataset.pageId !== page && d?.kind === 'move') {
        setMoving({})
        void moveToPageRef.current(d.ids, target.dataset.pageId)
        return
      }
      if (d?.kind === 'note') {
        const at = noteAtRef.current
        setNoteAt(null)
        const f = frames.find((x) => x.id === d.frame)
        const n = f?.notes.find((x) => x.id === d.id)
        // Not moved: a click, which opens the note.
        if (!at && f && n) return openNoteRef.current(f, n)
        if (!at || !f) return
        const notes = f.notes.map((n) => (n.id === at.id ? { ...n, x: at.x, y: at.y } : n))
        queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
          old
            ? { ...old, frames: old.frames.map((x) => (x.id === f.id ? { ...x, notes } : x)) }
            : old
        )
        void saveFrame(projectId, f.id, { notes }).catch((e: Error) => setError(e.message))
        return
      }
      if (d?.kind === 'size') {
        const s = sizingRef.current
        if (!s) return
        // Keep the new size on screen, then save it: it now keeps this height.
        queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
          old
            ? {
                ...old,
                frames: old.frames.map((f) =>
                  f.id === s.id ? { ...f, x: s.x, y: s.y, w: s.w, h: s.h, fixed: true } : f
                )
              }
            : old
        )
        setSizing(null)
        void artifactsApi()
          .update(projectId, s.id, { x: s.x, y: s.y, w: s.w, h: s.h, fixed: true })
          .then((res) => {
            if (!res.success) setError(res.error.message)
            return queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
          })
        return
      }
      if (d?.kind !== 'move' || !d.moved) return
      const moved = moving
      // Keep the new places on screen right away, then save them one after another.
      queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
        old
          ? { ...old, frames: old.frames.map((f) => (moved[f.id] ? { ...f, ...moved[f.id] } : f)) }
          : old
      )
      setMoving({})
      void (async () => {
        for (const [id, p] of Object.entries(moved)) {
          const res = await artifactsApi().update(projectId, id, p)
          if (!res.success) setError(res.error.message)
        }
        await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
      })()
    }
    const lost = (): void => up()
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    // Released outside the window (or the window lost focus): the drag ends there.
    window.addEventListener('blur', lost)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      window.removeEventListener('blur', lost)
    }
  }, [view, moving, projectId, shown, page]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    moveToPageRef.current = moveToPage
    openNoteRef.current = openNote
  })

  const startMove = (ids: string[], e: React.MouseEvent): void => {
    e.preventDefault()
    setDragging(true)
    drag.current = {
      kind: 'move',
      ids,
      x: e.clientX,
      y: e.clientY,
      from: Object.fromEntries(
        ids.map((id) => {
          const f = shown.find((x) => x.id === id)!
          return [id, { x: f.x, y: f.y }]
        })
      ),
      moved: false
    }
  }
  /** With the Select tool, dragging on empty board draws a box that selects frames. */
  const startBox = (e: React.MouseEvent, keep: string[]): void => {
    drag.current = { kind: 'box', ...toBoard(e), base: keep }
    setDragging(true)
  }
  /** The hand tool, Space or a drag on empty board moves the board. */
  const startPan = (e: React.MouseEvent): void => {
    drag.current = { kind: 'pan', x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }
    setDragging(true)
  }
  /** A side or corner of the selected frame pressed: the resize starts. */
  const startResize = (f: ArtifactFrame, edge: Edge, e: React.MouseEvent): void => {
    e.stopPropagation()
    e.preventDefault()
    setDragging(true)
    drag.current = {
      kind: 'size',
      id: f.id,
      edge,
      x: e.clientX,
      y: e.clientY,
      fx: f.x,
      fy: f.y,
      w: f.w,
      h: f.h
    }
  }
  /** The bottom edge double-clicked: a frame sized by hand fits its page again. */
  const fitPageAgain = (f: ArtifactFrame, edge: Edge, e: React.MouseEvent): void => {
    if (edge !== 'b' || !f.fixed) return
    e.stopPropagation()
    // Back to fitting its page.
    void artifactsApi()
      .update(projectId, f.id, {
        fixed: false,
        ...(heights[f.id] ? { h: heights[f.id] } : {})
      })
      .then(() => queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] }))
  }
  /** A note pressed: the drag that moves it starts. */
  const startNoteDrag = (f: ArtifactFrame, n: ArtifactNote, e: React.MouseEvent): void => {
    e.stopPropagation()
    e.preventDefault()
    setDragging(true)
    drag.current = {
      kind: 'note',
      frame: f.id,
      id: n.id,
      x: e.clientX,
      y: e.clientY,
      nx: n.x,
      ny: n.y
    }
  }
  return { startMove, startBox, startPan, startResize, fitPageAgain, startNoteDrag }
}
