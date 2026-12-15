import { describe, expect, it } from 'vitest'
import {
  FLAT_WAVE,
  bufferedTo,
  clockTime,
  playerKey,
  progressOf,
  speedLabel,
  wavePeaks
} from './media-player'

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

describe('wavePeaks', () => {
  it('takes the loudest sample in each slice, scaled to the loudest slice', () => {
    const samples = new Float32Array([0.1, -0.2, 0.5, -1, 0.25, 0.1])
    const bars = wavePeaks(samples, 3)
    expect(bars).toEqual([Math.round(8 + 0.2 * 92), 100, Math.round(8 + 0.25 * 92)])
  })

  it('stays flat for silence or nothing', () => {
    expect(wavePeaks(new Float32Array(0))).toBe(FLAT_WAVE)
    expect(wavePeaks(new Float32Array(10), 5).every((h) => h === 8)).toBe(true)
  })
})

describe('the video player', () => {
  it('knows how far ahead is loaded', () => {
    const ranges = [
      { start: 0, end: 12 },
      { start: 30, end: 40 }
    ]
    expect(bufferedTo(ranges, 5, 60)).toBeCloseTo(0.2)
    expect(bufferedTo(ranges, 35, 60)).toBeCloseTo(40 / 60)
    expect(bufferedTo(ranges, 20, 60)).toBeCloseTo(20 / 60)
    expect(bufferedTo(ranges, 5, NaN)).toBe(0)
  })

  it('maps the player keys', () => {
    expect(playerKey(' ')).toEqual({ kind: 'toggle' })
    expect(playerKey('ArrowLeft')).toEqual({ kind: 'skip', by: -5 })
    expect(playerKey('f')).toEqual({ kind: 'fullscreen' })
    expect(playerKey('x')).toBeNull()
    expect(speedLabel(1.25)).toBe('1.25×')
  })
})
