import { describe, expect, it } from 'vitest'
import { fakeDO, fakeKV } from './fake-kv'
import { NameLock } from './name-lock'
import { commitName, freeName, releaseName, reserveName, sitesOf, type SiteRecord } from './sites'

const site = (name: string, owner: number): SiteRecord => ({
  name,
  owner,
  ownerLogin: '',
  projectId: null,
  createdAt: '',
  updatedAt: ''
})

describe('holding a name', () => {
  const names = () => ({ SITES: fakeKV(), NAMES: fakeDO((state) => new NameLock(state)) })
  it('lets only one of two first publishes that race take it', async () => {
    const env = names()
    const [a, b] = await Promise.all([reserveName(env, 'shop', 1), reserveName(env, 'shop', 2)])
    expect([a, b].filter(Boolean)).toHaveLength(1)
  })
  it('keeps a live site’s name until it is deleted, even when KV hasn’t caught up', async () => {
    const env = names()
    expect(await reserveName(env, 'shop', 1)).toBe(true)
    expect(await commitName(env, 'shop', 1)).toBe(true)
    // A stale read shows no site record: the lock still says no.
    expect(await reserveName(env, 'shop', 2)).toBe(false)
    await releaseName(env, 'shop', 1) // a failed later publish never frees a live name
    expect(await reserveName(env, 'shop', 2)).toBe(false)
    await freeName(env, 'shop', 2) // only its holder can free it
    expect(await reserveName(env, 'shop', 2)).toBe(false)
    await freeName(env, 'shop', 1)
    expect(await reserveName(env, 'shop', 2)).toBe(true)
  })
  it('gives the name back when the publish fails', async () => {
    const env = names()
    expect(await reserveName(env, 'shop', 1)).toBe(true)
    expect(await reserveName(env, 'shop', 2)).toBe(false)
    await releaseName(env, 'shop', 1)
    expect(await reserveName(env, 'shop', 2)).toBe(true)
  })
  it('refuses a name whose site record from before the lock belongs to someone else', async () => {
    const env = { ...names(), SITES: fakeKV({ 'site:shop': site('shop', 2) }) }
    expect(await reserveName(env, 'shop', 1)).toBe(false)
    expect(await reserveName(env, 'shop', 2)).toBe(true)
  })
})

describe('sitesOf', () => {
  it('ignores an index key left for a site that now belongs to someone else', async () => {
    const env = { SITES: fakeKV({ 'site:x': site('x', 2), 'owner:1:x': '1', 'owner:2:x': '1' }) }
    expect(await sitesOf(env, 1)).toEqual([])
    expect((await sitesOf(env, 2)).map((s) => s.name)).toEqual(['x'])
  })
})
