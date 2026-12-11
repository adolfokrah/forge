import { describe, expect, it } from 'vitest'
import { dailySeries } from './traffic-series'

describe('dailySeries', () => {
  it('fills quiet days and adds up rows of the same day', () => {
    const since = new Date('2026-12-01T12:00:00Z')
    const row = (date: string, requests: number, p50: number) => ({
      dimensions: { date },
      sum: { requests, errors: 1 },
      quantiles: { cpuTimeP50: p50 }
    })
    const series = dailySeries([row('2026-12-02', 5, 2000), row('2026-12-02', 3, 4000)], since, 3)
    expect(series).toEqual([
      { date: '2026-12-02', requests: 8, errors: 2, cpuMs: 4 },
      { date: '2026-12-03', requests: 0, errors: 0, cpuMs: 0 },
      { date: '2026-12-04', requests: 0, errors: 0, cpuMs: 0 }
    ])
  })
})
