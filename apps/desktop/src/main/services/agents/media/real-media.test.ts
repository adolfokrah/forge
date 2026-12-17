import { describe, expect, it } from 'vitest'
import { fakeMediaLabel, isRealMedia } from './real-media'

const bytes = (hex: string): Uint8Array => Uint8Array.from(Buffer.from(hex, 'hex'))
const text = (s: string): Uint8Array => Uint8Array.from(Buffer.from(s))

describe('real media', () => {
  it('knows real images by their first bytes', () => {
    expect(isRealMedia('image', bytes('89504e470d0a1a0a0000'))).toBe(true)
    expect(isRealMedia('image', bytes('ffd8ffe000104a464946'))).toBe(true)
    expect(isRealMedia('image', text('GIF89a....'))).toBe(true)
    expect(isRealMedia('image', text('RIFF\x00\x00\x00\x00WEBPVP8 '))).toBe(true)
  })

  it('refuses a prompt written into an image file', () => {
    expect(isRealMedia('image', text('An dark and cinematic evening creative workspace.'))).toBe(
      false
    )
    expect(isRealMedia('image', new Uint8Array())).toBe(false)
  })

  it('takes any binary video or sound, but not text', () => {
    expect(isRealMedia('video', bytes('000000186674797069736f6d'))).toBe(true)
    expect(isRealMedia('audio', text('ID3\x04\x00\x00\x00\x00\x00\x00'))).toBe(true)
    expect(isRealMedia('audio', text('A calm piano melody, 30 seconds.'))).toBe(false)
  })

  it('says what a fake was meant to be', () => {
    expect(fakeMediaLabel('public/hero.png')).toBe("Saved hero.png, but it isn't a real image")
    expect(fakeMediaLabel('.forge/generated/song.mp3')).toBe(
      "Saved song.mp3, but it isn't a real sound"
    )
  })
})
