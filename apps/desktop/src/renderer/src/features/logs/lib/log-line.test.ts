import { describe, expect, it } from 'vitest'
import { errorLines, keptLabel, lastError, splitTime } from './log-line'

describe('splitTime', () => {
  it('takes the time of day off the front', () => {
    expect(splitTime('10:41:07 GET / 200')).toEqual({ time: '10:41:07', rest: 'GET / 200' })
  })
  it('leaves lines without one alone', () => {
    expect(splitTime('  ✖ boom')).toEqual({ time: null, rest: '  ✖ boom' })
  })
})

describe('errors', () => {
  const lines = [
    { text: '10:00:00 GET / 200', level: 'info' as const },
    { text: '10:00:01 POST /api 500', level: 'error' as const },
    { text: '  ✖ DATABASE_URL is missing', level: 'error' as const }
  ]
  it('finds the last error', () => {
    expect(lastError(lines)).toBe('DATABASE_URL is missing')
    expect(lastError([])).toBeNull()
  })
  it('collects the error lines', () => {
    expect(errorLines(lines)).toBe('10:00:01 POST /api 500\n  ✖ DATABASE_URL is missing')
  })
})

describe('keptLabel', () => {
  it('names the range', () => {
    expect(keptLabel('Last hour')).toBe('— kept from the last hour —')
    expect(keptLabel('Last 7 days')).toBe('— kept from the last 7 days —')
  })
})
