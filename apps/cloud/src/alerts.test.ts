import { afterEach, describe, expect, it, vi } from 'vitest'
import { rememberEmail, sendTestAlert, type AlertEnv } from './alerts'
import { customerFor } from './billing'
import { fakeKV } from './fake-kv'

afterEach(() => vi.unstubAllGlobals())

describe('usage emails', () => {
  it('forget an address once it is no longer public on GitHub', async () => {
    const env = { SITES: fakeKV() }
    await rememberEmail(env, 1, 'me@bakery.test')
    expect(await env.SITES.get('email:1')).toBe('me@bakery.test')
    await rememberEmail(env, 1, null)
    expect(await env.SITES.get('email:1')).toBeNull()
  })
  it('wait an hour between test emails even when sending fails', async () => {
    const send = vi.fn(async () => {
      throw new Error('mail down')
    })
    const env = { SITES: fakeKV({ 'email:1': 'me@bakery.test' }), STRIPE_SECRET_KEY: 'sk', EMAIL: { send } } as unknown as AlertEnv
    await expect(sendTestAlert(env, 1, 'hi')).rejects.toThrow('mail down')
    await expect(sendTestAlert(env, 1, 'hi')).rejects.toThrow('less than an hour')
    expect(send).toHaveBeenCalledTimes(1)
  })
})

describe('Stripe customers', () => {
  it('are created once per person, even when two checkouts race', async () => {
    const keys: (string | null)[] = []
    vi.stubGlobal('fetch', async (_: RequestInfo | URL, init?: RequestInit) => {
      keys.push(new Headers(init?.headers).get('Idempotency-Key'))
      return Response.json({ id: 'cus_1' })
    })
    const env = { SITES: fakeKV(), STRIPE_SECRET_KEY: 'sk' }
    await Promise.all([customerFor(env, { id: 7, login: 'me' }, true), customerFor(env, { id: 7, login: 'me' }, true)])
    expect(keys).toEqual(['forge-customer-7', 'forge-customer-7'])
  })
})
