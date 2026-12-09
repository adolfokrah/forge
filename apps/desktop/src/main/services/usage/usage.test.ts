import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  app: { getVersion: () => '0' }
}))
const { parseClaudeRateLimit, parseCodexRateLimits } = await import('./usage')

describe('plan usage', () => {
  it('reads Claude windows and a used-up plan', () => {
    const u = parseClaudeRateLimit({
      status: 'rejected',
      resetsAt: 1796757000,
      unifiedWindows: {
        five_hour: { utilization: 1, resetsAt: 1796757000 },
        seven_day: { utilization: 0.08 }
      }
    })
    expect(u.windows.map((w) => [w.label, w.usedPercent])).toEqual([
      ['5-hour limit', 100],
      ['Weekly limit', 8]
    ])
    expect(u.blocked).toBe(true)
    expect(u.blockedUntil).toBe(new Date(1796757000 * 1000).toISOString())
  })

  it('reads Codex windows; allowed when under the limit', () => {
    const u = parseCodexRateLimits({
      rateLimits: {
        primary: { usedPercent: 5, windowDurationMins: 43200, resetsAt: 1799341056 },
        secondary: { usedPercent: 40, windowDurationMins: 300, resetsAt: null },
        rateLimitReachedType: null
      }
    })
    expect(u.windows.map((w) => [w.label, w.usedPercent])).toEqual([
      ['Monthly limit', 5],
      ['5-hour limit', 40]
    ])
    expect(u.blocked).toBe(false)
  })

  it('treats a full Codex window as blocked until it resets', () => {
    const u = parseCodexRateLimits({
      rateLimits: {
        primary: { usedPercent: 100, windowDurationMins: 10080, resetsAt: 1799341056 },
        secondary: null,
        rateLimitReachedType: 'rate_limit_reached'
      }
    })
    expect(u.blocked).toBe(true)
    expect(u.windows[0].label).toBe('Weekly limit')
  })
})
