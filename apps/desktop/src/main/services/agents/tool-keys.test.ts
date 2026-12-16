import { describe, expect, it } from 'vitest'
import { toolKeys } from './tool-keys'

describe('toolKeys', () => {
  it('passes only the tools’ keys that are set', () => {
    expect(
      toolKeys([
        { key: 'HEYGEN_API_KEY', value: 'hg' },
        { key: 'EXPO_TOKEN', value: 'ex' },
        { key: 'ELEVENLABS_API_KEY', value: '  ' },
        { key: 'STRIPE_SECRET_KEY', value: 'sk' }
      ])
    ).toEqual({ HEYGEN_API_KEY: 'hg', EXPO_TOKEN: 'ex' })
  })
})
