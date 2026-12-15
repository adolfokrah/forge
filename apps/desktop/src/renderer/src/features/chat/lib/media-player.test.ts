import { describe, expect, it } from 'vitest'
import { clockTime, progressOf, waveBars } from './media-player'

describe('clockTime', () => {
  it('reads minutes and seconds', () => {
    expect(clockTime(48.7)).toBe('0:48')
    expect(clockTime(130)).toBe('2:10')
    expect(clockTime(725)).toBe('12:05')
  })
  it('reads 0:00 before the length is known', () => {
    expect(clockTime(NaN)).toBe('0:00')
    expect(clockTime(Infinity)).toBe('0:00')
  })
})

describe('progressOf', () => {
  it('is a fraction, 0 when the length is unknown', () => {
    expect(progressOf(30, 120)).toBe(0.25)
    expect(progressOf(5, NaN)).toBe(0)
    expect(progressOf(200, 100)).toBe(1)
  })
})

describe('waveBars', () => {
  it('draws the same bars for the same file, within 25–95%', () => {
    const a = waveBars('song.mp3')
    expect(a).toEqual(waveBars('song.mp3'))
    expect(a).toHaveLength(28)
    expect(a.every((h) => h >= 25 && h <= 95)).toBe(true)
    expect(waveBars('other.mp3')).not.toEqual(a)
  })
})
