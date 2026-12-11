import { describe, expect, it } from 'vitest'
import { stepsAt } from './demo-steps'

const steps = [
  { at: 1, label: 'Plan', added: 0 },
  { at: 2, label: 'Page', added: 40 }
]

describe('stepsAt', () => {
  it('shows nothing before the first step', () => {
    expect(stepsAt(steps, 3, 0.5)).toEqual([])
  })

  it('runs the newest step and finishes the earlier ones', () => {
    expect(stepsAt(steps, 3, 2.5).map((s) => [s.label, s.state, s.added])).toEqual([
      ['Plan', 'done', undefined],
      ['Page', 'running', 40]
    ])
  })

  it('finishes the last step at done', () => {
    expect(stepsAt(steps, 3, 3).every((s) => s.state === 'done')).toBe(true)
  })
})
