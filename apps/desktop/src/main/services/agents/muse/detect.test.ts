import { describe, expect, it } from 'vitest'
import { signedInFrom } from './detect'

describe('Muse sign-in check', () => {
  it('reads `muse usage`', () => {
    expect(signedInFrom(1, 'muse usage: not logged in: run `muse login` first')).toBe(false)
    expect(signedInFrom(0, 'Weekly allowance: 12% used')).toBe(true)
    expect(signedInFrom(1, 'network error')).toBeNull()
  })
})
