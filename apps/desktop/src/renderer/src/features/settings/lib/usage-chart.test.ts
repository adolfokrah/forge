import { describe, expect, it } from 'vitest'
import { axisTicks, offChart, runningTotal } from './usage-chart'

const DAILY = Array.from({ length: 15 }, (_, i) => ({
  date: `2026-12-${String(i + 1).padStart(2, '0')}`,
  requests: 10,
  cpuMs: 100,
  errors: 0
}))

describe('usage charts', () => {
  it('adds up the month day by day', () => {
    const days = runningTotal(DAILY, 'requests')
    expect(days.map((d) => d.total).slice(0, 3)).toEqual([10, 20, 30])
    expect(days.at(-1)?.total).toBe(150)
  })

  it('leaves out an allowance far above the use', () => {
    const days = runningTotal(DAILY, 'requests')
    expect(offChart(days, 10_000_000)).toBe(true)
    expect(offChart(days, 200)).toBe(false)
  })

  it('labels the first day and each week after', () => {
    expect(axisTicks(runningTotal(DAILY, 'requests'))).toHaveLength(3)
  })
})
