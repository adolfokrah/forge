import { describe, expect, it } from 'vitest'
import { mediaKeys } from './media-keys'

describe('mediaKeys', () => {
  it('passes only the media services’ keys that are set', () => {
    expect(
      mediaKeys([
        { key: 'HEYGEN_API_KEY', value: 'hg' },
        { key: 'ELEVENLABS_API_KEY', value: '  ' },
        { key: 'STRIPE_SECRET_KEY', value: 'sk' }
      ])
    ).toEqual({ HEYGEN_API_KEY: 'hg' })
  })
})
