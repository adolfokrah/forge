import { describe, expect, it } from 'vitest'
import { queryClient, unwrap } from './query'

describe('unwrap', () => {
  it('gives back the data of a successful result', async () => {
    await expect(unwrap({ success: true, data: [1, 2] })).resolves.toEqual([1, 2])
  })
  it('waits for a pending result', async () => {
    await expect(unwrap(Promise.resolve({ success: true as const, data: 'ok' }))).resolves.toBe(
      'ok'
    )
  })
  it('throws the IPC error message so views can show it', async () => {
    const failed = {
      success: false as const,
      error: { message: 'Neon is unreachable.', code: 'X' }
    }
    await expect(unwrap(failed)).rejects.toThrow('Neon is unreachable.')
  })
})

describe('queryClient defaults', () => {
  it('keeps data fresh for 30 s, cached for 10 min, and retries once', () => {
    const q = queryClient.getDefaultOptions().queries!
    expect(q.staleTime).toBe(30_000)
    expect(q.gcTime).toBe(600_000)
    expect(q.retry).toBe(1)
    expect(q.refetchOnReconnect).toBe(false)
  })
})
