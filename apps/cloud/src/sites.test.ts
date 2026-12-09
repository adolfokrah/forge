import { describe, expect, it } from 'vitest'
import { fakeKV } from './fake-kv'
import { claimKey, releaseName, reserveName, sitesOf, type SiteRecord } from './sites'

const site = (name: string, owner: number): SiteRecord => ({
  name, owner, ownerLogin: '', projectId: null, createdAt: '', updatedAt: ''
})

describe('reserving a new name', () => {
  it('lets only one of two first publishes that race take it', async () => {
    const env = { SITES: fakeKV() }
    // Both check before either writes its claim; the later claim wins after the pause.
    const [a, b] = await Promise.all([reserveName(env, 'shop', 1, 10), reserveName(env, 'shop', 2, 10)])
    expect([a, b].filter(Boolean)).toHaveLength(1)
  })
  it('refuses a name someone else is already taking', async () => {
    const env = { SITES: fakeKV({ [claimKey('shop')]: { owner: 2, at: '' } }) }
    expect(await reserveName(env, 'shop', 1, 0)).toBe(false)
    expect(await reserveName(env, 'shop', 2, 0)).toBe(true)
  })
  it('refuses a name whose site record appeared meanwhile', async () => {
    const env = { SITES: fakeKV({ 'site:shop': site('shop', 2) }) }
    expect(await reserveName(env, 'shop', 1, 0)).toBe(false)
  })
  it('drops only the owner’s own claim', async () => {
    const env = { SITES: fakeKV({ [claimKey('shop')]: { owner: 2, at: '' } }) }
    await releaseName(env, 'shop', 1)
    expect(env.SITES.data.has(claimKey('shop'))).toBe(true)
    await releaseName(env, 'shop', 2)
    expect(env.SITES.data.has(claimKey('shop'))).toBe(false)
  })
})

describe('sitesOf', () => {
  it('ignores an index key left for a site that now belongs to someone else', async () => {
    const env = { SITES: fakeKV({ 'site:x': site('x', 2), 'owner:1:x': '1', 'owner:2:x': '1' }) }
    expect(await sitesOf(env, 1)).toEqual([])
    expect((await sitesOf(env, 2)).map((s) => s.name)).toEqual(['x'])
  })
})
