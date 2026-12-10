import { afterEach, describe, expect, it, vi } from 'vitest'

const settings = { usageStats: true }
const kv = new Map<string, string>()
vi.mock('electron', () => ({ app: { getVersion: () => '0.1.4', isPackaged: true } }))
vi.mock('../../lib/db', () => ({
  getDb: () => ({
    prepare: (sql: string) => ({
      get: (key?: string) =>
        sql.includes("LIKE 'site:%'")
          ? undefined
          : kv.has(String(key))
            ? { value: kv.get(String(key)) }
            : undefined,
      run: (key: string, value: string) => {
        if (!kv.has(key)) kv.set(key, value)
      }
    })
  })
}))
vi.mock('../settings/app-settings', () => ({ getAppSettings: () => settings }))
vi.mock('../agents/registry', () => ({
  detectAgents: async () => [{ id: 'claude', installed: true, loggedIn: true }]
}))
vi.mock('../hosting/publish', () => ({ FORGE_CLOUD: 'https://cloud.test' }))

afterEach(() => {
  vi.unstubAllGlobals()
  settings.usageStats = true
})

describe('usage heartbeat', async () => {
  const { archName, installId, osName, sendHeartbeat } = await import('./heartbeat')

  it('keeps one random install id', () => {
    const id = installId()
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
    expect(installId()).toBe(id)
  })

  it('sends only anonymous fields', async () => {
    const sent: unknown[] = []
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      sent.push(JSON.parse(String(init.body)))
      return new Response(null, { status: 204 })
    })
    await sendHeartbeat()
    expect(sent).toHaveLength(1)
    expect(Object.keys(sent[0] as object).sort()).toEqual(
      ['agent', 'aiReady', 'arch', 'id', 'os', 'published', 'version'].sort()
    )
    expect(sent[0]).toMatchObject({
      version: '0.1.4',
      aiReady: true,
      agent: 'claude',
      published: false
    })
  })

  it('sends nothing when the person turned it off, and never throws', async () => {
    const fetch = vi.fn(async () => {
      throw new Error('offline')
    })
    vi.stubGlobal('fetch', fetch)
    settings.usageStats = false
    await sendHeartbeat()
    expect(fetch).not.toHaveBeenCalled()
    settings.usageStats = true
    await expect(sendHeartbeat()).resolves.toBeUndefined()
  })

  it('names the system', () => {
    expect(osName('darwin')).toBe('mac')
    expect(osName('win32')).toBe('windows')
    expect(osName('linux')).toBe('linux')
    expect(archName('arm64')).toBe('arm64')
    expect(archName('x64')).toBe('x64')
  })
})
