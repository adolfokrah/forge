import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
const emitted: unknown[] = []
vi.mock('../../lib/events', () => ({ emit: (_e: string, p: unknown) => emitted.push(p) }))
vi.mock('./tools', () => {
  class ToolError extends Error {}
  return {
    ToolError,
    prepare: () => undefined,
    look: async () => ({ text: 'Page: /', image: { data: 'AAAA', mimeType: 'image/jpeg' } }),
    click: async (_p: string, ref?: number) => {
      if (ref === 99) throw new ToolError('There is no element [99] any more.')
      return { text: `Clicked [${ref}].` }
    }
  }
})
vi.mock('./actions', () => ({
  screenshot: async () => ({ text: 'Shot', image: { data: 'AAAA', mimeType: 'image/jpeg' } })
}))
const { browserServerUrl, grant, handle } = await import('./mcp-server')

const call = (projectId: string, name: string, args = {}): Promise<unknown> =>
  handle(projectId, {
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name, arguments: args }
  })

describe('forge-browser MCP server', () => {
  it('answers initialize and lists the preview tools', async () => {
    const init = (await handle('p', {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-06-18' }
    })) as { result: { protocolVersion: string; capabilities: object } }
    expect(init.result.protocolVersion).toBe('2025-06-18')
    expect(init.result.capabilities).toEqual({ tools: {} })
    const list = (await handle('p', { jsonrpc: '2.0', id: 2, method: 'tools/list' })) as {
      result: { tools: { name: string }[] }
    }
    const names = list.result.tools.map((t) => t.name)
    // Named like Playwright MCP's tools.
    expect(
      names
        .filter((n) => n !== 'run_server' && n !== 'make_image')
        .every((n) => n.startsWith('browser_') || n.startsWith('github_'))
    ).toBe(true)
    for (const n of ['browser_snapshot', 'browser_click', 'browser_type', 'browser_tabs'])
      expect(names).toContain(n)
  })

  it('returns text and the screenshot, and marks the preview busy meanwhile', async () => {
    emitted.length = 0
    const r = (await call('p', 'browser_take_screenshot')) as {
      result: { content: { type: string }[] }
    }
    expect(r.result.content.map((c) => c.type)).toEqual(['text', 'image'])
    expect(emitted).toEqual([
      { projectId: 'p', action: 'busy', busy: true },
      { projectId: 'p', action: 'busy', busy: false }
    ])
  })

  it('reports tool problems to the AI as errors it can act on', async () => {
    const r = (await call('p', 'browser_click', { ref: 99 })) as {
      result: { isError: boolean; content: { text: string }[] }
    }
    expect(r.result.isError).toBe(true)
    expect(r.result.content[0].text).toMatch(/no element \[99\]/)
  })

  it('ignores notifications', async () => {
    expect(await handle('p', { jsonrpc: '2.0', method: 'notifications/initialized' })).toBeNull()
  })

  it('only serves runs with a live token, and only over POST', async () => {
    const url = await browserServerUrl()
    expect(new URL(url).hostname).toBe('127.0.0.1')
    const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' })
    expect((await fetch(url, { method: 'POST', body })).status).toBe(401)
    const { token, revoke } = grant('p')
    const auth = { Authorization: `Bearer ${token}` }
    expect((await fetch(url, { method: 'POST', body, headers: auth })).status).toBe(200)
    expect((await fetch(url, { headers: auth })).status).toBe(405)
    revoke()
    expect((await fetch(url, { method: 'POST', body, headers: auth })).status).toBe(401)
  })
})
