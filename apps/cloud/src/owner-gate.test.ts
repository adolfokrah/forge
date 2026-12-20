import { afterEach, describe, expect, it, vi } from 'vitest'
import { fakeDO } from './fake-kv'
import { dropSlot, OwnerGate, settleSlot, takeSlot, withOwnerLock } from './owner-gate'

const gates = () => ({ OWNERS: fakeDO((state) => new OwnerGate(state)) })
afterEach(() => vi.useRealTimers())

describe('site slots', () => {
  it('give one of two new sites asked for at once the only slot', async () => {
    const env = gates()
    const both = await Promise.all([
      takeSlot(env, 1, 'a', 1, [], 'p1'),
      takeSlot(env, 1, 'b', 1, [], 'p2')
    ])
    expect(both).toEqual(['ok', 'full'])
    // The publish that holds the slot can ask again.
    expect(await takeSlot(env, 1, 'a', 1, [], 'p1')).toBe('ok')
    // Another owner has their own.
    expect(await takeSlot(env, 2, 'b', 1, [], 'p3')).toBe('ok')
  })
  it('count sites that were live before slots existed', async () => {
    expect(await takeSlot(gates(), 1, 'new', 1, ['old'], 'p1')).toBe('full')
  })
  it('count a site named like something every object has', async () => {
    for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      // Not taken for free once the only slot is used...
      const env = gates()
      expect(await takeSlot(env, 1, 'a', 1, [], 'p1')).toBe('ok')
      expect(await takeSlot(env, 1, name, 1, ['a'], 'p2')).toBe('full')
      // ...and it uses the slot itself, whether it was just taken or was live before.
      const own = gates()
      expect(await takeSlot(own, 1, name, 1, [], 'p1')).toBe('ok')
      expect(await takeSlot(own, 1, 'b', 1, [], 'p2')).toBe('full')
      expect(await takeSlot(gates(), 1, 'b', 1, [name], 'p1')).toBe('full')
    }
  })
  it('have no limit on Pro, and still count after a move to Free', async () => {
    const env = gates()
    expect(await takeSlot(env, 1, 'a', null, [], 'p1')).toBe('ok')
    expect(await takeSlot(env, 1, 'b', null, ['a'], 'p2')).toBe('ok')
    expect(await takeSlot(env, 1, 'c', 1, ['a', 'b'], 'p3')).toBe('full')
  })
  it('come back when the site is deleted or its publish fails', async () => {
    const env = gates()
    expect(await takeSlot(env, 1, 'a', 1, [], 'p1')).toBe('ok')
    await dropSlot(env, 1, 'a', 'p1')
    expect(await takeSlot(env, 1, 'b', 1, [], 'p2')).toBe('ok')
    await settleSlot(env, 1, 'b', 'p2')
    await dropSlot(env, 1, 'b')
    expect(await takeSlot(env, 1, 'c', 1, [], 'p3')).toBe('ok')
  })
  it('go to one publish of a new site at a time, so a failed one frees only its own', async () => {
    const env = gates()
    expect(await takeSlot(env, 1, 'a', 1, [], 'p1')).toBe('ok')
    // The same site again while the first is still uploading: refused, it holds nothing.
    expect(await takeSlot(env, 1, 'a', 1, [], 'p2')).toBe('busy')
    await dropSlot(env, 1, 'a', 'p2')
    // The first still has the slot, so another site doesn't fit.
    expect(await takeSlot(env, 1, 'b', 1, [], 'p3')).toBe('full')
  })
  it('keep a slot that a later publish took over from one that died', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-20T10:00:00Z'))
    const env = gates()
    expect(await takeSlot(env, 1, 'a', 1, [], 'p1')).toBe('ok')
    vi.setSystemTime(new Date('2026-12-20T10:03:00Z'))
    expect(await takeSlot(env, 1, 'a', 1, [], 'p2')).toBe('ok')
    // The first one fails at last: the slot isn't its own any more.
    await dropSlot(env, 1, 'a', 'p1')
    expect(await takeSlot(env, 1, 'b', 1, [], 'p3')).toBe('full')
  })
  it('let a site that just went live be published again right away', async () => {
    const env = gates()
    expect(await takeSlot(env, 1, 'a', 1, [], 'p1')).toBe('ok')
    await settleSlot(env, 1, 'a', 'p1')
    expect(await takeSlot(env, 1, 'a', 1, [], 'p2')).toBe('ok')
  })
  it('lapse when the site never went live, but not while a publish may still run', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-20T10:00:00Z'))
    const env = gates()
    expect(await takeSlot(env, 1, 'a', 1, [], 'p1')).toBe('ok')
    vi.setSystemTime(new Date('2026-12-20T10:05:00Z'))
    expect(await takeSlot(env, 1, 'b', 1, [], 'p2')).toBe('full')
    vi.setSystemTime(new Date('2026-12-20T10:16:00Z'))
    expect(await takeSlot(env, 1, 'b', 1, [], 'p2')).toBe('ok')
  })
  it('stay with a site that is live, however long ago it was published', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-20T10:00:00Z'))
    const env = gates()
    expect(await takeSlot(env, 1, 'a', 1, [], 'p1')).toBe('ok')
    vi.setSystemTime(new Date('2026-12-21T10:00:00Z'))
    expect(await takeSlot(env, 1, 'b', 1, ['a'], 'p2')).toBe('full')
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
  it('lets a change that can wait take its turn once the first is done', async () => {
    const env = gates()
    const order: string[] = []
    let waiting: Promise<void> = Promise.resolve()
    await withOwnerLock(env, 1, async () => {
      waiting = withOwnerLock(env, 1, async () => void order.push('second'), { wait: true })
      await new Promise((r) => setTimeout(r, 30))
      order.push('first')
    })
    await waiting
    expect(order).toEqual(['first', 'second'])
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
