import type { Shape, Point } from '../types'

/** The drawing colors: red, yellow, blue, green. */
export const COLORS = ['#F85149', '#F2CC0C', '#3794FF', '#2EA043']
/** The drawing tools on the toolbar: tool, icon and label. */
export const TOOLS = [
  ['arrow', 'arrow-right', 'Arrow'],
  ['box', 'primitive-square', 'Box'],
  ['pen', 'edit', 'Draw'],
  ['text', 'text-size', 'Text']
] as const
const LINE = 3

/** Draws a line from `from` to `to` with a filled arrowhead at `to`. */
export function drawArrow(ctx: CanvasRenderingContext2D, from: Point, to: Point): void {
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
