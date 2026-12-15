import { describe, expect, it } from 'vitest'
import { exportFileName, renderPercent } from './export-logic'

describe('export logic', () => {
  it('never overwrites an earlier export', () => {
    expect(exportFileName('launch', [])).toBe('launch.mp4')
    expect(exportFileName('launch', ['launch.mp4', 'launch-2.mp4'])).toBe('launch-3.mp4')
  })

  it('reads progress from render output', () => {
    expect(renderPercent('Capturing frames 42%')).toBe(42)
    expect(renderPercent('  100 %')).toBe(100)
    expect(renderPercent('no number here')).toBeNull()
    expect(renderPercent('250%')).toBeNull()
  })
})
