import { describe, expect, it, vi } from 'vitest'
import { fakeKV } from './fake-kv'
import { checkRecentSites, type HealthEnv } from './site-health'

const now = new Date('2026-12-13T00:30:00Z')
const site = (name: string, owner: number, updatedAt: string, over = {}) => ({
  name,
  owner,
  ownerLogin: `user${owner}`,
  projectId: null,
  serverBytes: 10,
  createdAt: updatedAt,
  updatedAt,
  ...over
})
const page1101 = '<h1>Error 1101</h1> Worker threw exception'

function setup(answers: Record<string, number>): {
  env: HealthEnv
  send: ReturnType<typeof vi.fn>
  asked: string[]
  fetchImpl: typeof fetch
} {
  const send = vi.fn(async () => undefined)
  const asked: string[] = []
  const env = {
    SITES: fakeKV({
      'owner:1:shop': '1',
      'site:shop': site('shop', 1, '2026-12-12T12:19:29Z'),
      'owner:1:old': '1',
      'site:old': site('old', 1, '2026-12-01T00:00:00Z'),
      'owner:2:blog': '1',
      'site:blog': site('blog', 2, '2026-12-12T20:00:00Z'),
      'email:1': 'owner@bakery.test',
      'email:9': 'admin@forge.test'
    }),
    STRIPE_SECRET_KEY: '',
    SUBDOMAIN: 'forge-live',
    ADMIN_GITHUB_IDS: '9',
    EMAIL: { send }
  } as unknown as HealthEnv
  const fetchImpl = (async (input: RequestInfo | URL) => {
    const name = new URL(String(input)).hostname.split('.')[0]
    asked.push(name)
    const status = answers[name] ?? 200
    return new Response(status >= 500 ? page1101 : 'ok', { status })
  }) as unknown as typeof fetch
  return { env, send, asked, fetchImpl }
}

describe('the daily site health check', () => {
  it('asks only sites published in the last day, and reports the ones that throw', async () => {
    const { env, send, asked, fetchImpl } = setup({ shop: 500 })
    expect(await checkRecentSites(env, now, fetchImpl)).toEqual(['shop'])
    expect(asked.sort()).toEqual(['blog', 'shop'])
    expect(await env.SITES.get('broken:shop')).toContain('"cfError":"1101"')
    expect(await env.SITES.get('broken:blog')).toBeNull()
    const to = send.mock.calls.map((c) => (c as unknown as [{ to: string; subject: string }])[0])
    expect(to.map((m) => m.to).sort()).toEqual(['admin@forge.test', 'owner@bakery.test'])
    expect(to.find((m) => m.to === 'owner@bakery.test')?.subject).toContain(
      'shop answers with an error'
    )
  })
  it('tells people once a day per site, and forgets a site once it answers', async () => {
    const { env, send, fetchImpl } = setup({ shop: 500 })
    await checkRecentSites(env, now, fetchImpl)
    await checkRecentSites(env, now, fetchImpl)
    expect(send).toHaveBeenCalledTimes(2)
    const fine = (async () => new Response('ok', { status: 200 })) as unknown as typeof fetch
    await checkRecentSites(env, now, fine)
    expect(await env.SITES.get('broken:shop')).toBeNull()
  })
  it('skips a site that cannot be reached, and sends nothing without email', async () => {
    const { env, send } = setup({})
    const down = (async () => {
      throw new Error('ECONNRESET')
    }) as unknown as typeof fetch
    expect(await checkRecentSites(env, now, down)).toEqual([])
    expect(send).not.toHaveBeenCalled()
  })
})
