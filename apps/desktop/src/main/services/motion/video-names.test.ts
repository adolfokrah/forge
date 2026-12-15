import { describe, expect, it } from 'vitest'
import { cleanVideoName, nameFromId, uniqueVideoId, VIDEO_ID, videoSlug } from './video-names'

describe('video names', () => {
  it('makes folder names from names', () => {
    expect(videoSlug('Launch film!')).toBe('launch-film')
    expect(videoSlug('  Café Promo  ')).toBe('cafe-promo')
    expect(videoSlug('???')).toBe('video')
    expect(VIDEO_ID.test(videoSlug('x'.repeat(100)))).toBe(true)
  })

  it('never reuses a folder', () => {
    expect(uniqueVideoId('launch', [])).toBe('launch')
    expect(uniqueVideoId('launch', ['launch', 'launch-2'])).toBe('launch-3')
  })

  it('reads a folder name as a name', () => {
    expect(nameFromId('launch-film-2')).toBe('Launch film 2')
    expect(nameFromId('')).toBe('Video')
  })

  it('tidies typed names', () => {
    expect(cleanVideoName('  my\n video  ')).toBe('my video')
  })
})
