import { beforeEach, describe, expect, it, vi } from 'vitest'

// Forge's database and Keychain as plain maps; the network and sign-in as fakes.
const kv = new Map<string, string>()
vi.mock('../../lib/db', () => ({
  getDb: () => ({
    prepare: (sql: string) => ({
      get: (key: string) => (kv.has(key) ? { value: kv.get(key) } : undefined),
      run: (key: string, value: string) => {
        if (sql.startsWith('INSERT')) kv.set(key, value)
      }
    })
  })
}))
const secrets = new Map<string, string>()
vi.mock('../../lib/secure-store', () => ({
  saveSecret: (k: string, v: string) => secrets.set(k, v),
  loadSecret: (k: string) => secrets.get(k) ?? null,
  clearSecret: (k: string) => secrets.delete(k)
}))
const signedIn = new Set<string>()
vi.mock('./mcp-oauth', () => ({
  connectOAuth: vi.fn(async (id: string) => {
    signedIn.add(id)
    return { accessToken: 'oauth-token' }
  }),
  disconnectOAuth: vi.fn(async (id: string) => {
    signedIn.delete(id)
  }),
  loadOAuth: (id: string) => (signedIn.has(id) ? { accessToken: 'oauth-token' } : null),
  oauthToken: async (id: string) => (signedIn.has(id) ? 'oauth-token' : null)
}))
class McpHttpError extends Error {
  constructor(readonly status: number) {
    super(`The service said ${status}.`)
  }
}
const listTools = vi.fn()
vi.mock('./mcp-client', () => ({ McpHttpError, listTools: (...a: unknown[]) => listTools(...a) }))

const mcp = await import('./custom-mcp')
const open = vi.fn(async () => undefined)

describe('custom MCP servers', () => {
  beforeEach(() => {
    kv.clear()
    secrets.clear()
    signedIn.clear()
    listTools.mockReset()
  })

  it('saves a server that answers without a sign-in (Auto)', async () => {
    listTools.mockResolvedValue(['resolve-library-id', 'query-docs'])
    const list = await mcp.addCustomMcp(
      'p',
      { name: 'Context7', url: 'https://mcp.context7.com/mcp', auth: 'auto' },
      open
    )
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({
      name: 'Context7',
      auth: 'none',
      connected: true,
      tools: ['resolve-library-id', 'query-docs']
    })
    expect(list[0].id).toMatch(/^custom-context7-[0-9a-f]{6}$/)
    expect(open).not.toHaveBeenCalled()
  })

  it('signs in through the service when Auto finds it wants one', async () => {
    listTools.mockRejectedValueOnce(new McpHttpError(401)).mockResolvedValueOnce(['list_issues'])
    const [s] = await mcp.addCustomMcp(
      'p',
      { name: 'Linear', url: 'https://mcp.linear.app/mcp', auth: 'auto' },
      open
    )
    expect(s.auth).toBe('oauth')
    expect(s.connected).toBe(true)
    expect(listTools).toHaveBeenLastCalledWith('https://mcp.linear.app/mcp', {
      Authorization: 'Bearer oauth-token'
    })
  })

  it('keeps an API key in the Keychain and sends it in its header', async () => {
    listTools.mockResolvedValue([])
    const [s] = await mcp.addCustomMcp(
      'p',
      {
        name: 'Acme',
        url: 'https://acme.dev/mcp',
        auth: 'api_key',
        header: 'X-Key',
        secret: 'k-123'
      },
      open
    )
    expect(listTools).toHaveBeenCalledWith('https://acme.dev/mcp', { 'X-Key': 'k-123' })
    expect([...secrets.values()]).toEqual(['k-123'])
    expect(JSON.stringify([...kv.values()])).not.toContain('k-123')
    expect(await mcp.customMcpForRun('p')).toEqual([
      { name: s.id, url: 'https://acme.dev/mcp', token: 'k-123', header: 'X-Key' }
    ])
  })

  it('saves nothing when the server doesn’t answer or refuses the key', async () => {
    listTools.mockRejectedValue(new Error('fetch failed'))
    await expect(
      mcp.addCustomMcp('p', { name: 'Down', url: 'https://down.example/mcp', auth: 'none' }, open)
    ).rejects.toThrow(/couldn’t reach/)
    listTools.mockRejectedValue(new McpHttpError(401))
    await expect(
      mcp.addCustomMcp(
        'p',
        { name: 'B', url: 'https://b.example/mcp', auth: 'bearer', secret: 'bad' },
        open
      )
    ).rejects.toThrow(/refused that key/)
    expect(mcp.listCustomMcp('p')).toEqual([])
    expect(secrets.size).toBe(0)
  })

  it('checks the details first', async () => {
    await expect(
      mcp.addCustomMcp('p', { name: 'x', url: 'http://example.com/mcp', auth: 'none' }, open)
    ).rejects.toThrow(/https/)
    await expect(
      mcp.addCustomMcp('p', { name: 'x', url: 'https://a.dev/mcp', auth: 'bearer' }, open)
    ).rejects.toThrow(/key/)
    await expect(
      mcp.addCustomMcp(
        'p',
        { name: 'x', url: 'https://a.dev/mcp', auth: 'api_key', header: 'bad header', secret: 's' },
        open
      )
    ).rejects.toThrow(/header/)
    expect(listTools).not.toHaveBeenCalled()
  })

  it('refuses the same server twice in a project', async () => {
    listTools.mockResolvedValue([])
    await mcp.addCustomMcp('p', { name: 'A', url: 'https://a.dev/mcp', auth: 'none' }, open)
    await expect(
      mcp.addCustomMcp('p', { name: 'A2', url: 'https://a.dev/mcp', auth: 'none' }, open)
    ).rejects.toThrow(/already/)
  })

  it('removes a server and forgets its key or sign-in', async () => {
    listTools.mockRejectedValueOnce(new McpHttpError(401)).mockResolvedValueOnce([])
    const [s] = await mcp.addCustomMcp(
      'p',
      { name: 'L', url: 'https://l.dev/mcp', auth: 'auto' },
      open
    )
    expect(await mcp.removeCustomMcp('p', s.id)).toEqual([])
    expect(signedIn.size).toBe(0)
  })

  it('gives AI runs only connected servers', async () => {
    listTools.mockRejectedValueOnce(new McpHttpError(401)).mockResolvedValueOnce([])
    const [s] = await mcp.addCustomMcp(
      'p',
      { name: 'L', url: 'https://l.dev/mcp', auth: 'auto' },
      open
    )
    signedIn.delete(s.id) // the sign-in ran out
    expect(await mcp.customMcpForRun('p')).toEqual([])
    expect(mcp.listCustomMcp('p')[0].connected).toBe(false)
  })
})
