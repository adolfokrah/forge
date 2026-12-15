import { describe, expect, it } from 'vitest'
import {
  ENVELOPE_RATE,
  FLAT_WAVE,
  bufferedTo,
  clockTime,
  envelopeOf,
  levelAt,
  liveHeight,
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
  it('draws quiet slices short and loud ones tall, from each slice’s energy', () => {
    const quiet = Array.from({ length: 100 }, (_, i) => Math.sin(i) * 0.05)
    const loud = Array.from({ length: 100 }, (_, i) => Math.sin(i) * 0.9)
    const bars = wavePeaks(new Float32Array([...quiet, ...loud]), 2)
    expect(bars[0]).toBe(14)
    expect(bars[1]).toBe(100)
  })

  it('stays flat for silence or nothing', () => {
    expect(wavePeaks(new Float32Array(0))).toBe(FLAT_WAVE)
    expect(wavePeaks(new Float32Array(10), 5).every((h) => h === 14)).toBe(true)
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

describe('the live waveform', () => {
  it('reads loudness over time, scaled to the loudest moment', () => {
    const rate = 300
    const samples = new Float32Array(rate * 2)
    for (let i = rate; i < rate * 2; i++) samples[i] = Math.sin(i) * 0.8
    const env = envelopeOf(samples, rate)
    expect(env).toHaveLength(2 * ENVELOPE_RATE)
    expect(levelAt(env, 0.5)).toBe(0)
    expect(levelAt(env, 1.5)).toBeGreaterThan(0.9)
    expect(levelAt([], 1)).toBe(0)
  })
})

describe('liveHeight', () => {
  it('moves only the bars near the play position, most at it', () => {
    expect(liveHeight(50, 20, 5, 1)).toBe(50)
    expect(liveHeight(50, 5, 5, 1)).toBe(75)
    expect(liveHeight(50, 7, 5, 1)).toBeLessThan(75)
    expect(liveHeight(50, 5, 5, 0)).toBe(35)
    expect(liveHeight(90, 5, 5, 1)).toBe(100)
  })
})
