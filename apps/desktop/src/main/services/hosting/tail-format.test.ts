import { describe, expect, it } from 'vitest'
import { formatTailEvent, parseTailMessage } from './tail-format'

const TIME = /^\d\d:\d\d:\d\d /

describe('live log lines', () => {
  it('shows a request with its status and what the code logged', () => {
    const lines = formatTailEvent({
      outcome: 'ok',
      eventTimestamp: 1_765_000_000_000,
      event: {
        request: { url: 'https://shop.forge-live.workers.dev/api/x?y=1', method: 'POST' },
        response: { status: 201 }
      },
      logs: [{ level: 'log', message: ['saved', { id: 7 }] }],
      exceptions: []
    })
    expect(lines.map((l) => l.text.replace(TIME, ''))).toEqual([
      'POST /api/x?y=1 201',
      '  log: saved {"id":7}'
    ])
    expect(lines.map((l) => l.level)).toEqual(['info', 'dim'])
  })

  it('marks errors and crashes', () => {
    const lines = formatTailEvent({
      outcome: 'exception',
      event: { request: { url: 'https://x.test/', method: 'GET' }, response: { status: 500 } },
      logs: [{ level: 'error', message: ['bad'] }],
      exceptions: [{ name: 'TypeError', message: 'x is not a function' }]
    })
    expect(lines.map((l) => l.text.replace(TIME, ''))).toEqual([
      'GET / 500',
      '  error: bad',
      '  ✖ TypeError: x is not a function'
    ])
    expect(lines.every((l) => l.level === 'error')).toBe(true)
  })

  it('explains a request that ran out of CPU time', () => {
    const lines = formatTailEvent({
      outcome: 'exceededCpu',
      event: { request: { url: 'https://x.test/slow' } }
    })
    expect(lines[1].text).toBe('  ✖ stopped: it used too much CPU time')
  })

  it('names a scheduled run', () => {
    const [head] = formatTailEvent({ outcome: 'ok', event: { cron: '0 * * * *' } })
    expect(head.text.replace(TIME, '')).toBe('scheduled 0 * * * *')
  })

  it('ignores messages that are not events', () => {
    expect(parseTailMessage('not json')).toEqual([])
    expect(parseTailMessage('null')).toEqual([])
    expect(
      parseTailMessage('{"outcome":"ok","event":{"request":{"url":"https://x.test/"}}}')
    ).toHaveLength(1)
  })
})
