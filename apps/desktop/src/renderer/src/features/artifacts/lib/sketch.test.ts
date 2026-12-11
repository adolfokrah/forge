import { describe, expect, it } from 'vitest'
import type { Stroke } from '../types'
import { markAt } from './sketch'

const line: Stroke = {
  color: '#111111',
  size: 2,
  pts: [
    [0, 0],
    [100, 0]
  ]
}
const label: Stroke = { kind: 'text', color: '#111111', size: 20, pts: [[50, 50]], text: 'Hi' }

describe('markAt', () => {
  it('finds a line near one of its points', () => {
    expect(markAt([line], [3, 3], 1)).toBe(0)
    expect(markAt([line], [50, 50], 1)).toBeNull()
  })

  it('finds a label inside its box', () => {
    expect(markAt([label], [60, 60], 1)).toBe(0)
    expect(markAt([label], [200, 200], 1)).toBeNull()
  })

  it('picks the topmost (last drawn) first', () => {
    const over: Stroke = { ...line, pts: [[0, 0]] }
    expect(markAt([line, over], [0, 0], 1)).toBe(1)
  })

  it('reaches further when zoomed out', () => {
    expect(markAt([line], [0, 30], 1)).toBeNull()
    expect(markAt([line], [0, 30], 0.25)).toBe(0)
  })

  it('handles no drawing', () => {
    expect(markAt(undefined, [0, 0], 1)).toBeNull()
  })
})
