import { useEffect, useRef, useState } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'

type Tool = 'pen' | 'arrow' | 'box' | 'text'
type Point = { x: number; y: number }
type Shape =
  | { tool: 'pen'; color: string; points: Point[] }
  | { tool: 'arrow' | 'box'; color: string; from: Point; to: Point }
  | { tool: 'text'; color: string; at: Point; text: string }

const COLORS = ['#F85149', '#F2CC0C', '#3794FF', '#2EA043']
const LINE = 3

function drawArrow(ctx: CanvasRenderingContext2D, from: Point, to: Point): void {
  const angle = Math.atan2(to.y - from.y, to.x - from.x)
  const head = 14
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  ctx.lineTo(to.x, to.y)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(to.x, to.y)
  ctx.lineTo(to.x - head * Math.cos(angle - 0.45), to.y - head * Math.sin(angle - 0.45))
  ctx.lineTo(to.x - head * Math.cos(angle + 0.45), to.y - head * Math.sin(angle + 0.45))
  ctx.closePath()
  ctx.fill()
}

function paint(ctx: CanvasRenderingContext2D, shapes: Shape[], w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  ctx.lineWidth = LINE
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const s of shapes) {
    ctx.strokeStyle = s.color
    ctx.fillStyle = s.color
    if (s.tool === 'pen') {
      ctx.beginPath()
      s.points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
      ctx.stroke()
    } else if (s.tool === 'box') {
      ctx.strokeRect(s.from.x, s.from.y, s.to.x - s.from.x, s.to.y - s.from.y)
    } else if (s.tool === 'arrow') {
      drawArrow(ctx, s.from, s.to)
    } else if (s.tool === 'text') {
      ctx.font = '600 18px -apple-system, system-ui, sans-serif'
      // A dark outline keeps the note readable on any background.
      ctx.lineWidth = 4
      ctx.strokeStyle = 'rgba(0,0,0,.65)'
      ctx.strokeText(s.text, s.at.x, s.at.y)
      ctx.fillText(s.text, s.at.x, s.at.y)
      ctx.lineWidth = LINE
    }
  }
}

/**
 * Draw straight on top of the live preview: arrows, boxes, pen and text notes,
 * with a floating toolbar. "Attach" screenshots the preview with the drawing on it.
 */
export function AnnotateOverlay({
  onCancel,
  onAttach
}: {
  onCancel: () => void
  /** Called with the toolbar hidden, so the screenshot shows only the page and the drawing. */
  onAttach: () => Promise<void>
}): React.JSX.Element {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [tool, setTool] = useState<Tool>('arrow')
  const [color, setColor] = useState(COLORS[0])
  const [shapes, setShapes] = useState<Shape[]>([])
  const [draft, setDraft] = useState<Shape | null>(null)
  const [typing, setTyping] = useState<{ at: Point; text: string } | null>(null)
  const [capturing, setCapturing] = useState(false)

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

  useEffect(() => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    paint(ctx, draft ? [...shapes, draft] : shapes, c.width, c.height)
  }, [shapes, draft])

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && !typing) onCancel()
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') setShapes((s) => s.slice(0, -1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel, typing])

  const at = (e: React.PointerEvent): Point => {
    const r = canvas.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const commitText = (): void => {
    if (typing?.text.trim())
      setShapes((s) => [...s, { tool: 'text', color, at: typing.at, text: typing.text.trim() }])
    setTyping(null)
  }

  const attach = async (): Promise<void> => {
    commitText()
    setCapturing(true)
    // Let the toolbar disappear before the screenshot is taken.
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    await onAttach()
  }

  return (
    <div className="annotate-layer">
      <canvas
        ref={canvas}
        className={cn('annotate-live', tool === 'text' && 'text-tool')}
        onMouseDown={(e) => tool === 'text' && e.preventDefault()}
        onPointerDown={(e) => {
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
        }}
        onPointerMove={(e) => {
          if (!draft) return
          const p = at(e)
          if (draft.tool === 'pen') setDraft({ ...draft, points: [...draft.points, p] })
          else if (draft.tool !== 'text') setDraft({ ...draft, to: p })
        }}
        onPointerUp={() => {
          if (draft) setShapes((s) => [...s, draft])
          setDraft(null)
        }}
      />
      {typing && (
        <input
          className="input annotate-text"
          autoFocus
          placeholder="Type a note, then Enter"
          style={{ left: typing.at.x, top: typing.at.y - 14, color }}
          value={typing.text}
          onChange={(e) => setTyping({ ...typing, text: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitText()
            if (e.key === 'Escape') setTyping(null)
          }}
          ref={(el) => {
            if (el) requestAnimationFrame(() => el.focus())
          }}
          onBlur={commitText}
        />
      )}
      {!capturing && (
        <div className="annotate-toolbar" role="toolbar" aria-label="Draw on the page">
          <div className="seg">
            {(
              [
                ['arrow', 'arrow-right', 'Arrow'],
                ['box', 'primitive-square', 'Box'],
                ['pen', 'edit', 'Draw'],
                ['text', 'text-size', 'Text']
              ] as const
            ).map(([t, icon, label]) => (
              <button
                key={t}
                type="button"
                className={cn(tool === t && 'on')}
                title={label}
                onClick={() => setTool(t)}
              >
                <Icon name={icon} />
              </button>
            ))}
          </div>
          <div className="annotate-colors">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                title="Color"
                className={cn(color === c && 'on')}
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
          <IconButton
            title="Undo (⌘Z)"
            disabled={!shapes.length}
            onClick={() => setShapes((s) => s.slice(0, -1))}
          >
            <Icon name="discard" />
          </IconButton>
          <span className="annotate-sep" />
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button disabled={!shapes.length && !typing} onClick={() => void attach()}>
            <Icon name="add" size={14} /> Attach to message
          </Button>
        </div>
      )}
    </div>
  )
}
