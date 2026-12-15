import { describe, expect, it } from 'vitest'
import { mediaType, parseRange } from './range'

describe('parseRange', () => {
  it('reads the usual forms', () => {
    expect(parseRange('bytes=0-', 1000)).toEqual({ start: 0, end: 999 })
    expect(parseRange('bytes=100-199', 1000)).toEqual({ start: 100, end: 199 })
    expect(parseRange('bytes=-200', 1000)).toEqual({ start: 800, end: 999 })
    expect(parseRange('bytes=900-5000', 1000)).toEqual({ start: 900, end: 999 })
  })

  it('sends the whole file with no or an odd header, and refuses past the end', () => {
    expect(parseRange(null, 1000)).toBeNull()
    expect(parseRange('items=0-1', 1000)).toBeNull()
    expect(parseRange('bytes=1000-', 1000)).toBe('unsatisfiable')
  })

  it('knows media types', () => {
    expect(mediaType('a/B.MP3')).toBe('audio/mpeg')
    expect(mediaType('clip.mp4')).toBe('video/mp4')
    expect(mediaType('x.bin')).toBe('application/octet-stream')
  })
})
