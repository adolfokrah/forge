import { describe, expect, it } from 'vitest'
import { limiter } from './limiter'

describe('limiter', () => {
  it('never runs more than n jobs at once, and runs them all in order', async () => {
    const slot = limiter(2)
    let running = 0
    let most = 0
    const started: number[] = []
    const job = (i: number) => async (): Promise<number> => {
      started.push(i)
      running++
      most = Math.max(most, running)
      await new Promise((r) => setTimeout(r, 5))
      running--
      return i
    }
    const results = await Promise.all([0, 1, 2, 3, 4].map((i) => slot(job(i))))
    expect(results).toEqual([0, 1, 2, 3, 4])
    expect(started).toEqual([0, 1, 2, 3, 4])
    expect(most).toBe(2)
  })
  it('frees the slot when a job fails', async () => {
    const slot = limiter(1)
    await expect(slot(() => Promise.reject(new Error('x')))).rejects.toThrow('x')
    await expect(slot(() => Promise.resolve(1))).resolves.toBe(1)
  })
})
