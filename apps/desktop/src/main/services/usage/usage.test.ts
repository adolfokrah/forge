import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  app: { getVersion: () => '0' }
}))
const { parseAntigravityUsage, parseClaudeRateLimit, parseCodexRateLimits, parseDeepSeekBalance } =
  await import('./usage')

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

  it('reads the DeepSeek prepaid balance and spend', () => {
    const u = parseDeepSeekBalance({
      code: 0,
      data: {
        biz_code: 0,
        biz_data: {
          normal_wallets: [{ currency: 'USD', balance: '1.8842825590000000' }],
          bonus_wallets: [{ currency: 'USD', balance: '0' }],
          total_costs: [{ currency: 'USD', amount: '4.1157174440000000' }]
        }
      }
    })
    expect(u).toMatchObject({
      agent: 'deepseek',
      windows: [],
      blocked: false,
      balance: { currency: 'USD', amount: '1.88' },
      spent: { currency: 'USD', amount: '4.12' }
    })
  })

  it('reads Antigravity quota groups, used percentages and reset times', () => {
    const u = parseAntigravityUsage({
      command: {
        data: {
          groups: [
            {
              name: 'Gemini Models',
              buckets: [
                {
                  name: 'Weekly Limit Remaining',
                  window: 'weekly',
                  remaining_fraction: 0.955,
                  reset_time: '2026-12-21T09:15:03.000Z'
                }
              ]
            },
            {
              name: 'Claude Models',
              buckets: [
                {
                  name: 'Five Hour Limit Remaining',
                  window: 'five_hour',
                  remaining_fraction: 0.5,
                  reset_time: '2026-12-14T12:00:00.000Z'
                }
              ]
            }
          ]
        }
      }
    })
    expect(u?.windows).toEqual([
      {
        label: 'Gemini Models · Weekly limit',
        usedPercent: 5,
        resetsAt: '2026-12-21T09:15:03.000Z'
      },
      {
        label: 'Claude Models · 5-hour limit',
        usedPercent: 50,
        resetsAt: '2026-12-14T12:00:00.000Z'
      }
    ])
    expect(u?.blocked).toBe(false)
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
