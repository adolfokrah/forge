import { describe, expect, it, vi } from 'vitest'

// Live: publishes a real project to Forge hosting and takes it down again.
// Run through scripts that pass FORGE_LIVE_GH_TOKEN and FORGE_LIVE_DIR.
const token = process.env.FORGE_LIVE_GH_TOKEN
const dir = process.env.FORGE_LIVE_DIR
const kv = new Map<string, string>()
vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
vi.mock('../../lib/events', () => ({ emit: () => undefined }))
vi.mock('../../lib/db', () => ({
  getDb: () => ({
    prepare: (sql: string) => ({
      get: (k: string) => (kv.has(k) ? { value: kv.get(k) } : undefined),
      run: (k: string, v?: string) => (sql.startsWith('DELETE') ? kv.delete(k) : kv.set(k, v!))
    })
  })
}))
vi.mock('../github/auth', () => ({ requireToken: () => token }))

describe.skipIf(!token || !dir)('publishing live', () => {
  it(
    'publishes, serves pages and API with secrets, then unpublishes',
    async () => {
      const { publish, unpublish } = await import('./publish')
      const name = process.env.FORGE_LIVE_NAME ?? 'forge-live-test'
      const site = await publish('00000000-0000-4000-8000-000000000001', dir!, name)
      let home = ''
      for (let i = 0; i < 12 && !home; i++) {
        const r = await fetch(site.url)
        if (r.ok) home = await r.text()
        else await new Promise((res) => setTimeout(res, 5000))
      }
      const api = await (
        await fetch(`${site.url}${process.env.FORGE_LIVE_API ?? '/api/hello'}`)
      ).json()
      console.log('LIVE', site.url, 'home ok:', home.length > 0, 'api:', JSON.stringify(api))
      expect(home.length).toBeGreaterThan(0)
      expect(api.secretLength).toBe(11)
      await unpublish('00000000-0000-4000-8000-000000000001')
    },
    15 * 60_000
  )
})
