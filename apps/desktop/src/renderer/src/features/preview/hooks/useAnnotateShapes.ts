import { useEffect, useState } from 'react'
import { paint } from '../lib/annotate-paint'
import type { Point, Shape, Tool, TypingNote } from '../types'

/** The marks drawn on the overlay: drawing them with the pointer, text notes, undo, and painting. */
export function useAnnotateShapes(
  canvas: React.RefObject<HTMLCanvasElement | null>,
  tool: Tool,
  color: string
): {
  shapes: Shape[]
  setShapes: React.Dispatch<React.SetStateAction<Shape[]>>
  typing: TypingNote | null
  setTyping: (typing: TypingNote | null) => void
  commitText: () => void
  onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => void
  onPointerMove: (e: React.PointerEvent<HTMLCanvasElement>) => void
  onPointerUp: () => void
} {
  const [shapes, setShapes] = useState<Shape[]>([])
  const [draft, setDraft] = useState<Shape | null>(null)
  const [typing, setTyping] = useState<TypingNote | null>(null)

  useEffect(() => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    paint(ctx, draft ? [...shapes, draft] : shapes, c.width, c.height)
  }, [canvas, shapes, draft])

  const at = (e: React.PointerEvent): Point => {
    const r = canvas.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const commitText = (): void => {
    if (typing?.text.trim())
      setShapes((s) => [...s, { tool: 'text', color, at: typing.at, text: typing.text.trim() }])
    setTyping(null)
  }

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    if (tool === 'text') {
      // Otherwise the click moves focus off the note box the moment it opens.
      e.preventDefault()
      if (typing) commitText()
      setTyping({ at: at(e), text: '' })
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = at(e)
    setDraft(tool === 'pen' ? { tool, color, points: [p] } : { tool, color, from: p, to: p })
  }

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    if (!draft) return
    const p = at(e)
    if (draft.tool === 'pen') setDraft({ ...draft, points: [...draft.points, p] })
    else if (draft.tool !== 'text') setDraft({ ...draft, to: p })
  }

  const onPointerUp = (): void => {
    if (draft) setShapes((s) => [...s, draft])
    setDraft(null)
  }

  return {
    shapes,
    setShapes,
    typing,
    setTyping,
    commitText,
    onPointerDown,
    onPointerMove,
    onPointerUp
  }
}
