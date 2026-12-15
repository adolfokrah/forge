import type { Shape } from '../types'

/** The drawing tools on Annotate's toolbar, after "Point at an element": tool, icon and label. */
export const TOOLS = [
  ['pen', 'edit', 'Draw'],
  ['box', 'primitive-square', 'Box'],
  ['text', 'comment', 'Comment']
] as const
const LINE = 2.5

/** Clears the canvas and draws every shape on it. */
export function paint(ctx: CanvasRenderingContext2D, shapes: Shape[], w: number, h: number): void {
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
