import { afterEach, describe, expect, it, vi } from 'vitest'
import { fakeDO } from './fake-kv'
import { dropSlot, OwnerGate, takeSlot, withOwnerLock } from './owner-gate'

const gates = () => ({ OWNERS: fakeDO((state) => new OwnerGate(state)) })
afterEach(() => vi.useRealTimers())

describe('site slots', () => {
  it('give one of two new sites asked for at once the only slot', async () => {
    const env = gates()
    const both = await Promise.all([takeSlot(env, 1, 'a', 1, []), takeSlot(env, 1, 'b', 1, [])])
    expect(both).toEqual([true, false])
    // The site that holds the slot can ask again (its publish is tried again).
    expect(await takeSlot(env, 1, 'a', 1, [])).toBe(true)
    // Another owner has their own.
    expect(await takeSlot(env, 2, 'b', 1, [])).toBe(true)
  })
  it('count sites that were live before slots existed', async () => {
    expect(await takeSlot(gates(), 1, 'new', 1, ['old'])).toBe(false)
  })
  it('have no limit on Pro, and still count after a move to Free', async () => {
    const env = gates()
    expect(await takeSlot(env, 1, 'a', null, [])).toBe(true)
    expect(await takeSlot(env, 1, 'b', null, ['a'])).toBe(true)
    expect(await takeSlot(env, 1, 'c', 1, ['a', 'b'])).toBe(false)
  })
  it('come back when the site is deleted or its publish fails', async () => {
    const env = gates()
    expect(await takeSlot(env, 1, 'a', 1, [])).toBe(true)
    await dropSlot(env, 1, 'a')
    expect(await takeSlot(env, 1, 'b', 1, [])).toBe(true)
  })
  it('lapse when the site never went live, but not while a publish may still run', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-20T10:00:00Z'))
    const env = gates()
    expect(await takeSlot(env, 1, 'a', 1, [])).toBe(true)
    vi.setSystemTime(new Date('2026-12-20T10:05:00Z'))
    expect(await takeSlot(env, 1, 'b', 1, [])).toBe(false)
    vi.setSystemTime(new Date('2026-12-20T10:16:00Z'))
    expect(await takeSlot(env, 1, 'b', 1, [])).toBe(true)
  })
  it('stay with a site that is live, however long ago it was published', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-20T10:00:00Z'))
    const env = gates()
    expect(await takeSlot(env, 1, 'a', 1, [])).toBe(true)
    vi.setSystemTime(new Date('2026-12-21T10:00:00Z'))
    expect(await takeSlot(env, 1, 'b', 1, ['a'])).toBe(false)
  })
})

describe('the owner lock', () => {
  it('refuses a second change while the first is still running, then lets the next through', async () => {
    const env = gates()
    await withOwnerLock(env, 1, async () => {
      await expect(withOwnerLock(env, 1, async () => 'second')).rejects.toMatchObject({
        status: 409,
        code: 'busy'
      })
      // Someone else's changes are their own.
      expect(await withOwnerLock(env, 2, async () => 'other')).toBe('other')
    })
    expect(await withOwnerLock(env, 1, async () => 'next')).toBe('next')
  })
  it('is released when the change fails', async () => {
    const env = gates()
    await expect(
      withOwnerLock(env, 1, async () => {
        throw new Error('no')
      })
    ).rejects.toThrow('no')
    expect(await withOwnerLock(env, 1, async () => 'next')).toBe('next')
  })
  it('lapses when nobody releases it', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-20T10:00:00Z'))
    const env = gates()
    const stub = env.OWNERS.get(env.OWNERS.idFromName('1'))
    await stub.fetch('https://owners.forge/', {
      method: 'POST',
      body: JSON.stringify({ op: 'lock', holder: 'gone' })
    })
    await expect(withOwnerLock(env, 1, async () => 'x')).rejects.toMatchObject({ status: 409 })
    vi.setSystemTime(new Date('2026-12-20T10:01:01Z'))
    expect(await withOwnerLock(env, 1, async () => 'x')).toBe('x')
  })
})
