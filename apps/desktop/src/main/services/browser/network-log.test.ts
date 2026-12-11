import { EventEmitter } from 'events'
import { describe, expect, it, vi } from 'vitest'

vi.mock('./input', () => ({ cdp: vi.fn(async () => undefined) }))
const { networkLines, watchNetwork } = await import('./network-log')

const tab = (): { debugger: EventEmitter } => ({ debugger: new EventEmitter() })

describe('the requests a preview tab made', () => {
  it('keeps method, address and status, and failures', async () => {
    const t = tab()
    await watchNetwork(t as never)
    const send = (method: string, params: object): boolean =>
      t.debugger.emit('message', {}, method, params)
    send('Network.requestWillBeSent', {
      requestId: '1',
      type: 'Fetch',
      request: { method: 'POST', url: 'https://api.example.com/orders' }
    })
    send('Network.responseReceived', { requestId: '1', response: { status: 201 } })
    send('Network.requestWillBeSent', {
      requestId: '2',
      type: 'XHR',
      request: { method: 'GET', url: 'https://api.example.com/me' }
    })
    send('Network.loadingFailed', { requestId: '2', errorText: 'net::ERR_BLOCKED' })
    send('Network.requestWillBeSent', {
      requestId: '3',
      request: { method: 'GET', url: 'data:image/png;base64,AA' }
    })
    expect(networkLines(t as never)).toEqual([
      'POST https://api.example.com/orders → 201 [Fetch]',
      'GET https://api.example.com/me → failed (net::ERR_BLOCKED) [XHR]'
    ])
  })

  it('keeps only the last 100', async () => {
    const t = tab()
    await watchNetwork(t as never)
    for (let i = 0; i < 120; i++)
      t.debugger.emit('message', {}, 'Network.requestWillBeSent', {
        requestId: String(i),
        request: { method: 'GET', url: `https://x.com/${i}` }
      })
    const lines = networkLines(t as never)
    expect(lines).toHaveLength(100)
    expect(lines[0]).toContain('/20 ')
  })

  it('has nothing for a tab it never watched', () => {
    expect(networkLines(tab() as never)).toEqual([])
  })
})
