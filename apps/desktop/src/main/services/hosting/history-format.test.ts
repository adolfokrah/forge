import { describe, expect, it } from 'vitest'
import { formatHistory } from './history-format'

const TIME = /^\d\d:\d\d:\d\d /

describe('kept log lines', () => {
  it('orders oldest first and shows requests with their lines', () => {
    const lines = formatHistory([
      { time: 2, kind: 'log', level: 'log', message: 'saved', requestId: 'r' },
      {
        time: 1,
        kind: 'request',
        level: 'ok',
        message: '',
        method: 'POST',
        path: '/api',
        status: 201
      }
    ])
    expect(lines.map((l) => l.text.replace(TIME, ''))).toEqual(['POST /api 201', '  log: saved'])
    expect(lines.map((l) => l.level)).toEqual(['info', 'dim'])
  })

  it('marks a crashed request with its error', () => {
    const lines = formatHistory([
      {
        time: 1,
        kind: 'request',
        level: 'exception',
        message: 'TypeError: boom',
        path: '/',
        status: 500
      }
    ])
    expect(lines.map((l) => l.text.replace(TIME, ''))).toEqual(['GET / 500', '  ✖ TypeError: boom'])
    expect(lines.every((l) => l.level === 'error')).toBe(true)
  })

  it('explains an outcome without an error message', () => {
    const [, why] = formatHistory([{ time: 1, kind: 'request', level: 'exceededCpu', message: '' }])
    expect(why.text).toBe('  ✖ stopped: it used too much CPU time')
  })
})
