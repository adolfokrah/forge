import { describe, expect, it } from 'vitest'
import { callTool, readReply } from './mcp-client'

describe('calling a connector tool from Forge', () => {
  it('reads plain JSON and event-stream replies', () => {
    expect(readReply('{"jsonrpc":"2.0","id":1,"result":{}}', 'application/json')).toEqual({
      jsonrpc: '2.0',
      id: 1,
      result: {}
    })
    const sse = 'event: message\ndata: {"jsonrpc":"2.0","id":2,"result":{"content":[]}}\n\n'
    expect(readReply(sse, 'text/event-stream').result).toEqual({ content: [] })
  })

  it('initializes, keeps the session and returns the tool’s text', async () => {
    const seen: { method?: string; session: string | null; auth: string | null }[] = []
    const fake = (async (_url: string, init: RequestInit) => {
      const h = new Headers(init.headers)
      const body = init.body
        ? (JSON.parse(String(init.body)) as { method: string; id?: number })
        : null
      seen.push({
        method: body?.method,
        session: h.get('mcp-session-id'),
        auth: h.get('authorization')
      })
      if (body?.method === 'initialize')
        return new Response('{"jsonrpc":"2.0","id":1,"result":{}}', {
          headers: { 'content-type': 'application/json', 'mcp-session-id': 's1' }
        })
      if (body?.method === 'tools/call')
        return new Response(
          'data: {"jsonrpc":"2.0","id":2,"result":{"content":[{"type":"text","text":"Name: x\\nID: 1\\nToken: re_abc_123"}]}}\n\n',
          { headers: { 'content-type': 'text/event-stream' } }
        )
      return new Response(null, { status: 202 })
    }) as unknown as typeof fetch
    const text = await callTool(
      'https://mcp.test/mcp',
      'tok',
      'create-api-key',
      { name: 'x' },
      fake
    )
    expect(/Token: (re_[A-Za-z0-9_]+)/.exec(text)?.[1]).toBe('re_abc_123')
    expect(seen.map((s) => s.method)).toEqual([
      'initialize',
      'notifications/initialized',
      'tools/call',
      undefined
    ])
    expect(seen.slice(1).every((s) => s.session === 's1')).toBe(true)
    expect(seen.every((s) => s.auth === 'Bearer tok')).toBe(true)
  })

  it('fails on a refused tool call', async () => {
    const fake = (async (_u: string, init: RequestInit) => {
      const m = init.body ? (JSON.parse(String(init.body)) as { method: string }).method : ''
      return new Response(
        m === 'tools/call'
          ? '{"jsonrpc":"2.0","id":2,"result":{"isError":true,"content":[{"type":"text","text":"Not allowed"}]}}'
          : '{"jsonrpc":"2.0","id":1,"result":{}}',
        { headers: { 'content-type': 'application/json' } }
      )
    }) as unknown as typeof fetch
    await expect(callTool('https://mcp.test/mcp', 't', 'x', {}, fake)).rejects.toThrow(
      'Not allowed'
    )
  })
})
