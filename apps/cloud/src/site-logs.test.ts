import { describe, expect, it } from 'vitest'
import { normalizeEvent } from './site-logs'

describe('kept log events', () => {
  it('reads a request with its outcome and status', () => {
    expect(
      normalizeEvent({
        timestamp: 1_765_000_000_000,
        $metadata: { type: 'cf-worker-event', requestId: 'r1' },
        $workers: {
          outcome: 'ok',
          event: {
            request: { url: 'https://shop.forge-live.workers.dev/api/x?y=1', method: 'POST' },
            response: { status: 201 }
          }
        }
      })
    ).toEqual({
      time: 1_765_000_000_000,
      kind: 'request',
      level: 'ok',
      message: '',
      requestId: 'r1',
      method: 'POST',
      path: '/api/x?y=1',
      status: 201
    })
  })

  it('reads a line the site logged', () => {
    expect(
      normalizeEvent({
        timestamp: 5,
        $metadata: { type: 'cf-worker-log', message: 'saved 7', level: 'error', requestId: 'r1' }
      })
    ).toEqual({ time: 5, kind: 'log', level: 'error', message: 'saved 7', requestId: 'r1' })
  })

  it('keeps the error of a crashed request', () => {
    const e = normalizeEvent({
      timestamp: 5,
      $metadata: { type: 'cf-worker-event', error: 'TypeError: x is not a function' },
      $workers: { outcome: 'exception', event: { request: { url: 'https://x.test/' } } }
    })
    expect(e).toMatchObject({
      kind: 'request',
      level: 'exception',
      message: 'TypeError: x is not a function',
      path: '/'
    })
  })

  it('drops what has no time', () => {
    expect(normalizeEvent({ $metadata: { message: 'x' } })).toBeNull()
  })
})
