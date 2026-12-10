import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { type Env } from './index'
import { fakeDO, fakeKV } from './fake-kv'
import { NameLock } from './name-lock'
import { recordUpdateCheck, updateCheckPlatform, updateCheckStats } from './update-checks'
import { extraSitesThisMonth } from './limits'

// Update checks: every installed Forge (any version) fetching its update feed counts once
// per network and day, without the network's address being kept.

type Point = { indexes?: string[]; blobs?: string[]; doubles?: number[] }

describe('update checks', () => {
  it('knows each platform’s feed and nothing else', () => {
    expect(updateCheckPlatform('latest-mac.yml')).toBe('mac')
    expect(updateCheckPlatform('latest.yml')).toBe('windows')
    expect(updateCheckPlatform('latest-linux.yml')).toBe('linux')
    expect(updateCheckPlatform('latest-linux-arm64.yml')).toBe('linux-arm64')
    expect(updateCheckPlatform('Forge-0.1.4-arm64-mac.zip')).toBeNull()
    expect(updateCheckPlatform('latest-mac.yml.blockmap')).toBeNull()
  })

  it('keeps a daily hash of the network, never the address', async () => {
    const points: Point[] = []
    const binding = { writeDataPoint: (p: Point) => points.push(p) }
    const req = (ip: string) =>
      new Request('https://cloud.test/updates/latest-mac.yml', {
        headers: { 'cf-connecting-ip': ip }
      })
    const day1 = new Date('2026-12-10T08:00:00Z')
    const day2 = new Date('2026-12-11T08:00:00Z')
    await recordUpdateCheck(binding, 'secret', req('203.0.113.7'), 'mac', day1)
    await recordUpdateCheck(binding, 'secret', req('203.0.113.7'), 'mac', day1)
    await recordUpdateCheck(binding, 'secret', req('203.0.113.7'), 'mac', day2)
    await recordUpdateCheck(binding, 'secret', req('198.51.100.1'), 'mac', day1)
    expect(points).toHaveLength(4)
    expect(JSON.stringify(points)).not.toContain('203.0.113.7')
    expect(points[0]!.blobs).toEqual(['mac', 'XX'])
    // Same network, same day: same hash. Next day or another network: a different one.
    expect(points[1]!.indexes).toEqual(points[0]!.indexes)
    expect(points[2]!.indexes).not.toEqual(points[0]!.indexes)
    expect(points[3]!.indexes).not.toEqual(points[0]!.indexes)
    expect(points[0]!.indexes![0]).toMatch(/^[0-9a-f]{24}$/)
  })

  it('never throws, even when counting fails', async () => {
    const broken = {
      writeDataPoint: () => {
        throw new Error('down')
      }
    }
    await expect(
      recordUpdateCheck(broken, 's', new Request('https://x.test/'), 'mac')
    ).resolves.toBeUndefined()
  })

  it('turns daily rows into today and per-day averages', () => {
    const now = new Date('2026-12-10T12:00:00Z')
    const daily = [
      { key: '2026-12-01 00:00:00', count: 30 },
      { key: '2026-12-09 00:00:00', count: 14 },
      { key: '2026-12-10 00:00:00', count: 7 }
    ]
    const s = updateCheckStats(daily, [{ key: 'mac', count: 5 }], 7, now)
    expect(s.today).toBe(7)
    expect(s.last7).toBe(3) // (14 + 7) / 7
    expect(s.last30).toBe(2) // (30 + 14 + 7) / 30
    expect(s.daily.map((r) => r.count)).toEqual([14, 7])
    expect(s.byPlatform).toEqual([{ key: 'mac', count: 5 }])
    expect(updateCheckStats(daily.slice(0, 2), [], 7, now).today).toBe(0)
  })
})

describe('update checks through Forge Cloud', () => {
  let points: Point[] = []
  let waiting: Promise<unknown>[] = []
  beforeEach(() => {
    points = []
    waiting = []
    vi.stubGlobal('caches', {
      default: { match: async () => new Response('0.1.4'), put: async () => undefined }
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  const env = (): Env =>
    ({
      SITES: fakeKV({}),
      NAMES: fakeDO((state) => new NameLock(state)),
      VISIT_SALT: 'salt',
      FORGE_DOWNLOADS: { writeDataPoint: () => undefined },
      FORGE_UPDATE_CHECKS: { writeDataPoint: (p: Point) => points.push(p) }
    }) as unknown as Env
  const ctx = {
    waitUntil: (p: Promise<unknown>) => waiting.push(p),
    passThroughOnException: () => undefined
  } as unknown as ExecutionContext
  const get = async (path: string) => {
    const res = await worker.fetch(
      new Request(`https://cloud.test${path}`, { headers: { 'cf-connecting-ip': '192.0.2.4' } }),
      env(),
      ctx
    )
    await Promise.all(waiting)
    return res
  }

  it('counts a feed check and still sends the update', async () => {
    const res = await get('/updates/latest.yml')
    expect(res.status).toBe(302)
    expect(points).toHaveLength(1)
    expect(points[0]!.blobs?.[0]).toBe('windows')
  })

  it('doesn’t count installer downloads as checks', async () => {
    expect((await get('/updates/Forge-0.1.4-arm64-mac.zip')).status).toBe(302)
    expect(points).toEqual([])
  })
})

describe('extra sites this month', () => {
  it('charges Pro for sites beyond 3, by the month’s peak', async () => {
    const SITES = fakeKV({ 'peak-sites:2026-12:7': '5' })
    const env = { SITES } as never
    const now = new Date('2026-12-10T00:00:00Z')
    expect(await extraSitesThisMonth(env, 7, 'pro', now)).toEqual({
      peak: 5,
      billable: 2,
      cents: 600
    })
    expect(await extraSitesThisMonth(env, 7, 'free', now)).toEqual({
      peak: 5,
      billable: 0,
      cents: 0
    })
    expect(await extraSitesThisMonth(env, 8, 'pro', now)).toEqual({
      peak: 0,
      billable: 0,
      cents: 0
    })
  })
})
