import { useEffect, useRef, useState } from 'react'
import type { ArtifactFrame } from '@shared/models'
import { INKS } from '../lib/constants'
import { markAt } from '../lib/sketch'
import type { Sketch, Stroke, Typing, View } from '../types'

/** Drawing on a frame, for the AI to turn into a design: lines, labels, picking and moving them. */
export function useSketch({
  view,
  framePoint,
  frames,
  shown,
  setSel
}: {
  view: View
  framePoint: (f: ArtifactFrame, e: { clientX: number; clientY: number }) => [number, number]
  frames: ArtifactFrame[]
  shown: ArtifactFrame[]
  setSel: (id: string | null) => void
}): {
  sketch: Sketch | null
  setSketch: React.Dispatch<React.SetStateAction<Sketch | null>>
  ink: string
  setInk: (ink: string) => void
  sketchAsk: string
  setSketchAsk: (text: string) => void
  pen: 'line' | 'text' | 'move'
  setPen: (pen: 'line' | 'text' | 'move') => void
  mark: number | null
  setMark: (i: number | null) => void
  typing: Typing | null
  startTyping: (t: Typing) => void
  addText: () => void
  onTypingKey: (e: React.KeyboardEvent) => void
  startStroke: (f: ArtifactFrame, e: React.MouseEvent) => void
  undoStroke: () => void
} {
  /* ---------- drawing on a frame, for the AI to turn into a design ---------- */
  // `sent`: the frame's version when it went to the AI; the drawing clears once the
  // redesigned frame arrives (a new version).
  const [sketch, setSketch] = useState<{
    frame: string
    strokes: Stroke[]
    sent?: number
  } | null>(null)
  const [ink, setInk] = useState(INKS[0])
  // What the person wants the sketch to become (optional): goes first in the message.
  const [sketchAsk, setSketchAsk] = useState('')
  const drawing = useRef(false)
  // The draw tool's pen, or its text: click on the frame and type a label.
  const [pen, setPen] = useState<'line' | 'text' | 'move'>('line')
  // The draw tool's Select: one line or label picked, and the drag moving it.
  const [mark, setMark] = useState<number | null>(null)
  const moving2 = useRef<{ i: number; from: [number, number]; pts: [number, number][] } | null>(
    null
  )
  const [typing, setTyping] = useState<{
    frame: string
    x: number
    y: number
    value: string
  } | null>(null)
  // The label being typed, also in a ref: a click elsewhere both blurs the box and starts
  // the next label, and only one of them may save it.
  const typingRef = useRef<typeof typing>(null)
  const startTyping = (t: NonNullable<typeof typing>): void => {
    typingRef.current = t
    setTyping(t)
  }
  const addText = (): void => {
    const t = typingRef.current
    typingRef.current = null
    setTyping((cur) => (cur === t ? null : cur))
    if (!t?.value.trim()) return
    const label: Stroke = {
      kind: 'text',
      color: ink,
      size: Math.max(14, 18 / view.z),
      pts: [[t.x, t.y]],
      text: t.value.trim()
    }
    setSketch((s) => ({
      frame: t.frame,
      strokes: s?.frame === t.frame ? [...s.strokes, label] : [label]
    }))
  }
  /** Keys in the label box: Enter adds it, Escape drops it. */
  const onTypingKey = (e: React.KeyboardEvent): void => {
    e.stopPropagation()
    if (e.key === 'Enter') addText()
    if (e.key === 'Escape') {
      typingRef.current = null
      setTyping(null)
    }
  }
  const startStroke = (f: ArtifactFrame, e: React.MouseEvent): void => {
    e.preventDefault()
    if (pen === 'move') {
      const pt = framePoint(f, e)
      const i = sketch?.frame === f.id ? markAt(sketch?.strokes, pt, view.z) : null
      setMark(i)
      if (i !== null && sketch) {
        drawing.current = true
        moving2.current = { i, from: pt, pts: sketch.strokes[i].pts }
      }
      return
    }
    setMark(null)
    if (pen === 'text') {
      addText()
      const [x, y] = framePoint(f, e)
      setSel(f.id)
      startTyping({ frame: f.id, x, y, value: '' })
      return
    }
    drawing.current = true
    // Lines keep the same width on screen whatever the zoom.
    const stroke: Stroke = { color: ink, size: Math.max(2, 3 / view.z), pts: [framePoint(f, e)] }
    setSel(f.id)
    setSketch((s) => ({
      frame: f.id,
      strokes: s?.frame === f.id ? [...s.strokes, stroke] : [stroke]
    }))
  }
  // The redesigned frame arrived: the drawing has done its job.
  useEffect(() => {
    if (sketch?.sent === undefined) return
    const f = frames.find((x) => x.id === sketch.frame)
    if (!f || (f.version !== sketch.sent && !f.drafting && !f.updating)) {
      const t = setTimeout(() => setSketch(null), 0)
      return () => clearTimeout(t)
    }
    return undefined
  }, [frames, sketch])
  useEffect(() => {
    if (!sketch || sketch.sent !== undefined) return
    const f = shown.find((x) => x.id === sketch.frame)
    const move = (e: MouseEvent): void => {
      if (!drawing.current || !f) return
      const pt = framePoint(f, e)
      const mv = moving2.current
      if (mv) {
        // Dragging a picked line or label: every point moves by the same amount.
        const dx = pt[0] - mv.from[0],
          dy = pt[1] - mv.from[1]
        setSketch((s) => {
          if (!s) return s
          const strokes = [...s.strokes]
          const m = strokes[mv.i]
          strokes[mv.i] = {
            ...m,
            pts: mv.pts.map(([x, y]) => [x + dx, y + dy])
          } as Stroke
          return { ...s, strokes }
        })
        return
      }
      setSketch((s) => {
        if (!s?.strokes.length) return s
        const last = s.strokes[s.strokes.length - 1]
        if (last.kind === 'text') return s
        return { ...s, strokes: [...s.strokes.slice(0, -1), { ...last, pts: [...last.pts, pt] }] }
      })
    }
    const up = (): void => {
      drawing.current = false
      moving2.current = null
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
  })
  /** Undo: the last line or label goes. */
  const undoStroke = (): void => {
    setMark(null)
    setSketch((s) => (s ? { ...s, strokes: s.strokes.slice(0, -1) } : s))
  }
  return {
    sketch,
    setSketch,
    ink,
    setInk,
    sketchAsk,
    setSketchAsk,
    pen,
    setPen,
    mark,
    setMark,
    typing,
    startTyping,
    addText,
    onTypingKey,
    startStroke,
    undoStroke
  }
}
