import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { type Env } from './index'
import { fakeDO, fakeKV } from './fake-kv'
import { NameLock } from './name-lock'
import { githubCounts, updatePayload } from './download-stats'

// Download counting: the redirects stay the same and each real download adds one row.

let points: { indexes?: string[]; blobs?: string[]; doubles?: number[] }[] = []
let sql: string[] = []

beforeEach(() => {
  points = []
  sql = []
  // The latest release is looked up through the Workers cache; here it's always 0.1.3.
  vi.stubGlobal('caches', {
    default: { match: async () => new Response('0.1.3'), put: async () => undefined }
  })
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    if (url === 'https://api.github.com/user') {
      const token = String(new Headers(init?.headers).get('Authorization')).replace('Bearer ', '')
      const users: Record<string, { id: number; login: string }> = {
        ghu_admin: { id: 37264779, login: 'admin' },
        ghu_other: { id: 2, login: 'other' }
      }
      return users[token] ? Response.json(users[token]) : new Response('{}', { status: 401 })
    }
    if (url.startsWith('https://api.github.com/applications/'))
      return Response.json({ app: { client_id: 'Iv23lifZhnNgATyt20Pj' } })
    if (url.startsWith('https://api.github.com/repos/adolfokrah/forge/releases'))
      return Response.json([
        {
          tag_name: 'v0.1.3',
          draft: false,
          assets: [
            { name: 'Forge-0.1.3-arm64.dmg', download_count: 40 },
            { name: 'latest-mac.yml', download_count: 900 }
          ]
        },
        {
          tag_name: 'v0.1.4',
          draft: true,
          assets: [{ name: 'Forge-0.1.4-arm64.dmg', download_count: 5 }]
        }
      ])
    if (url.endsWith('/analytics_engine/sql')) {
      sql.push(String(init?.body))
      return Response.json({
        data: String(init?.body).includes('toStartOfDay')
          ? [
              { key: '2026-12-10 00:00:00', kind: 'install', count: '7' },
              { key: '2026-12-10 00:00:00', kind: 'update', count: '3' }
            ]
          : [{ key: 'mac-arm64', kind: 'install', count: '7' }]
      })
    }
    throw new Error(`unexpected fetch ${url}`)
  })
})
afterEach(() => vi.unstubAllGlobals())

const env = (): Env =>
  ({
    SITES: fakeKV({}),
    NAMES: fakeDO((state) => new NameLock(state)),
    VISIT_SALT: 'salt',
    ACCOUNT_ID: 'acc',
    CF_API_TOKEN: 't',
    GITHUB_CLIENT_SECRET: 'gh-secret',
    ADMIN_GITHUB_IDS: '37264779',
    FORGE_DOWNLOADS: { writeDataPoint: (p: (typeof points)[number]) => points.push(p) }
  }) as unknown as Env
const ctx = {
  waitUntil: () => undefined,
  passThroughOnException: () => undefined
} as unknown as ExecutionContext
const get = (e: Env, path: string, headers: Record<string, string> = {}) =>
  worker.fetch(new Request(`https://cloud.test${path}`, { headers }), e, ctx)

describe('download counts', () => {
  it('counts a website download and still redirects to the installer', async () => {
    const res = await get(env(), '/download/mac-arm64', {
      referer: 'https://forge-app.site/download'
    })
    expect(res.status).toBe(302)
    expect(res.headers.get('Location')).toBe(
      'https://github.com/adolfokrah/forge/releases/download/v0.1.3/Forge-0.1.3-arm64.dmg'
    )
    expect(points).toEqual([
      {
        indexes: ['mac-arm64'],
        blobs: ['install', 'mac-arm64', '0.1.3', 'XX', 'forge-app.site'],
        doubles: [1]
      }
    ])
  })

  it('counts an update only when an installed copy fetches the installer itself', async () => {
    const e = env()
    for (const f of ['latest-mac.yml', 'Forge-0.1.3-arm64-mac.zip.blockmap']) {
      expect((await get(e, `/updates/${f}`)).status).toBe(302)
    }
    expect(points).toEqual([])
    await get(e, '/updates/Forge-0.1.3-arm64-mac.zip')
    expect(points[0].blobs?.slice(0, 3)).toEqual(['update', 'arm64-mac.zip', '0.1.3'])
  })

  it('counts an update once per install and version, however often it’s fetched', async () => {
    const e = env()
    const a = { 'X-Forge-Install': '17de80ee-0f86-42f3-978c-865b4c09a5b8' }
    const b = { 'X-Forge-Install': 'a0819275-8c80-4e81-a316-573619ff9ed6' }
    for (const h of [a, a, b]) {
      expect((await get(e, '/updates/Forge-Setup-0.1.3-x64.exe', h)).status).toBe(302)
    }
    expect(points).toHaveLength(2)
    await get(e, '/updates/Forge-Setup-0.1.4-x64.exe', a)
    expect(points).toHaveLength(3)
  })

  it('counts an update without an install id once per network and version', async () => {
    const e = env()
    const net = (ip: string) => ({ 'cf-connecting-ip': ip, 'X-Forge-Install': 'not-an-id' })
    for (const ip of ['1.1.1.1', '1.1.1.1', '2.2.2.2'])
      await get(e, '/updates/Forge-Setup-0.1.3-x64.exe', net(ip))
    expect(points).toHaveLength(2)
  })

  it('counts a website download once per network, installer and day', async () => {
    const e = env()
    const ip = { 'cf-connecting-ip': '1.1.1.1' }
    for (const t of ['mac-arm64', 'mac-arm64', 'windows-x64'])
      expect((await get(e, `/download/${t}`, ip)).status).toBe(302)
    expect(points.map((p) => p.indexes?.[0])).toEqual(['mac-arm64', 'windows-x64'])
  })

  it('skips bots', async () => {
    await get(env(), '/download/mac-arm64', { 'user-agent': 'Googlebot/2.1' })
    expect(points).toEqual([])
  })

  it('still redirects when counting fails', async () => {
    const e = {
      ...env(),
      FORGE_DOWNLOADS: {
        writeDataPoint: () => {
          throw new Error('down')
        }
      }
    } as unknown as Env
    expect((await get(e, '/download/mac-arm64')).status).toBe(302)
  })

  it('knows which update files are installers', () => {
    expect(updatePayload('Forge-Setup-0.1.3-x64.exe')).toEqual({
      version: '0.1.3',
      target: 'x64.exe'
    })
    expect(updatePayload('forge_0.1.3_amd64.deb')).toEqual({
      version: '0.1.3',
      target: 'amd64.deb'
    })
    expect(updatePayload('latest.yml')).toBeNull()
  })
})

describe('admin view', () => {
  it('is hidden from everyone but Forge’s admins', async () => {
    expect(
      (await get(env(), '/v1/admin/downloads', { Authorization: 'Bearer ghu_other' })).status
    ).toBe(404)
    expect(sql).toEqual([])
  })

  it('adds up downloads through Forge and GitHub’s own counts', async () => {
    const res = await get(env(), '/v1/admin/downloads?days=7', {
      Authorization: 'Bearer ghu_admin'
    })
    expect(res.status).toBe(200)
    const body = (await res.json()) as {
      days: number
      forge: { installs: number; updates: number; targets: unknown[] }
      github: { total: number; files: unknown[] }
    }
    expect(body.days).toBe(7)
    expect(body.forge.installs).toBe(7)
    expect(body.forge.updates).toBe(3)
    expect(body.forge.targets).toEqual([{ key: 'mac-arm64', kind: 'install', count: 7 }])
    // Drafts and the updater's small files don't count.
    expect(body.github).toEqual({
      total: 40,
      files: [{ release: 'v0.1.3', name: 'Forge-0.1.3-arm64.dmg', downloads: 40 }]
    })
    for (const q of sql) expect(q).toContain("INTERVAL '7' DAY")
    // Rows alike within a minute count once, whatever site linked to them.
    for (const q of sql) {
      expect(q).toContain('toStartOfMinute(timestamp)')
      expect(q).toContain('GROUP BY blob1, blob2, blob3, blob4, minute')
    }
  })
})

describe('GitHub counts', () => {
  it('shows the last counts when GitHub says no', async () => {
    const kv = fakeKV({})
    expect(await githubCounts(kv)).toHaveLength(1)
    await kv.delete('github-download-counts')
    vi.stubGlobal('fetch', async () => new Response('rate limited', { status: 403 }))
    expect(await githubCounts(kv)).toEqual([
      { release: 'v0.1.3', name: 'Forge-0.1.3-arm64.dmg', downloads: 40 }
    ])
  })
})
