import { describe, expect, it, vi } from 'vitest'
import { neonApi, seg } from './neon-api'

describe('Neon API paths from stored names', () => {
  const b = { project: 'p', branch: 'b' }

  it("refuses '.' and '..' before any request", async () => {
    const fetchStub = vi.fn()
    const api = neonApi('napi_dummy', fetchStub as unknown as typeof fetch)
    for (const bad of ['..', '.'])
      await expect(api.deleteAuthUser(b as never, bad)).rejects.toThrow()
    await expect(api.deleteObject(b as never, 'site-files', '..')).rejects.toThrow()
    await expect(api.presign(b as never, 'site-files', '..', 'get' as never)).rejects.toThrow()
    expect(fetchStub).not.toHaveBeenCalled()
  })

  it('encodes everything else, slashes included', () => {
    expect(seg('photos/a b.jpg')).toBe('photos%2Fa%20b.jpg')
    expect(() => seg('')).toThrow()
  })
})
