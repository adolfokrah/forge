import { describe, expect, it, vi } from 'vitest'
import { paint } from './annotate-paint'

/** A canvas context that records the calls made on it. */
function fakeCtx(): CanvasRenderingContext2D {
  const names = [
    'clearRect',
    'beginPath',
    'moveTo',
    'lineTo',
    'stroke',
    'strokeRect',
    'closePath',
    'fill',
    'strokeText',
    'fillText'
  ]
  return Object.fromEntries(names.map((n) => [n, vi.fn()])) as unknown as CanvasRenderingContext2D
}

describe('paint', () => {
  it('clears, then draws each kind of shape', () => {
    const ctx = fakeCtx()
    paint(
      ctx,
      [
        { tool: 'box', color: 'r', from: { x: 1, y: 1 }, to: { x: 4, y: 5 } },
        {
          tool: 'pen',
          color: 'r',
          points: [
            { x: 0, y: 0 },
            { x: 10, y: 0 }
          ]
        },
        { tool: 'text', color: 'r', at: { x: 2, y: 3 }, text: 'note' }
      ],
      100,
      50
    )
    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 100, 50)
    expect(ctx.strokeRect).toHaveBeenCalledWith(1, 1, 3, 4)
    expect(ctx.lineTo).toHaveBeenCalledWith(10, 0)
    expect(ctx.fillText).toHaveBeenCalledWith('note', 2, 3)
  })
})
