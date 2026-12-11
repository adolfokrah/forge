import { useRef, useState } from 'react'
import type { NoteAt, Rect, Sizing } from '../types'

/** What a drag shows while it runs: the selection box, frames moved or resized, a note moved. */
export function useDragState(): {
  box: Rect | null
  setBox: (b: Rect | null) => void
  moving: Record<string, { x: number; y: number }>
  setMoving: (m: Record<string, { x: number; y: number }>) => void
  dragging: boolean
  setDragging: (on: boolean) => void
  noteAt: NoteAt | null
  noteAtRef: React.RefObject<NoteAt | null>
  setNoteAt: (v: NoteAt | null) => void
  sizing: Sizing | null
  sizingRef: React.RefObject<Sizing | null>
  setSizing: (v: Sizing | null) => void
} {
  // The box being dragged on the board to select frames (board pixels).
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  // Where frames are while being dragged (saved when the drag ends).
  const [moving, setMoving] = useState<Record<string, { x: number; y: number }>>({})
  // While anything is dragged, frames ignore the mouse so the release always reaches the board.
  const [dragging, setDragging] = useState(false)
  // A note being dragged to a new spot on its frame (frame pixels), saved when it's dropped.
  const [noteAt, setNoteAtState] = useState<{ id: string; x: number; y: number } | null>(null)
  const noteAtRef = useRef<typeof noteAt>(null)
  const setNoteAt = (v: typeof noteAt): void => {
    noteAtRef.current = v
    setNoteAtState(v)
  }
  // A frame being resized by its handles (board pixels), saved when the drag ends.
  const [sizing, setSizingState] = useState<{
    id: string
    x: number
    y: number
    w: number
    h: number
  } | null>(null)
  // Also in a ref: the drag-end handler must see the size as last dragged.
  const sizingRef = useRef<typeof sizing>(null)
  const setSizing = (v: typeof sizing): void => {
    sizingRef.current = v
    setSizingState(v)
  }
  return {
    box,
    setBox,
    moving,
    setMoving,
    dragging,
    setDragging,
    noteAt,
    noteAtRef,
    setNoteAt,
    sizing,
    sizingRef,
    setSizing
  }
}
