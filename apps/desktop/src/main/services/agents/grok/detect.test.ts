import { describe, expect, it } from 'vitest'
import { signedInFrom } from './detect'

describe('Grok sign-in check', () => {
  it('reads `grok models`', () => {
    expect(signedInFrom(0, 'You are not authenticated.\n\nDefault model: grok-4.6')).toBe(false)
    expect(signedInFrom(0, 'Default model: grok-4.6\n\nAvailable models:\n  * grok-4.6')).toBe(true)
    expect(signedInFrom(1, '')).toBeNull()
  })
})
