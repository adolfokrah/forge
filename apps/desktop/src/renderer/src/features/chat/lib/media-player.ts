// How the chat's own video and sound players show time and the sound's waveform.

/** Seconds as "0:48" or "12:05"; nothing known yet reads "0:00". */
export function clockTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** How far through it is, 0 to 1. */
export function progressOf(current: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0
  return Math.min(1, Math.max(0, current / duration))
}

/** Bars shown before the sound is decoded: a flat, quiet line. */
export const FLAT_WAVE = Array.from({ length: 44 }, () => 12)

/**
 * A sound's waveform as bar heights (8–100%): the loudest sample in each of `count`
 * equal slices of the decoded audio, scaled to the loudest slice.
 */
export function wavePeaks(samples: Float32Array, count = 44): number[] {
  if (!samples.length) return FLAT_WAVE
  const size = Math.max(1, Math.floor(samples.length / count))
  const peaks = Array.from({ length: count }, (_, b) => {
    let peak = 0
    const end = Math.min(samples.length, (b + 1) * size)
    for (let i = b * size; i < end; i++) peak = Math.max(peak, Math.abs(samples[i]))
    return peak
  })
  const top = Math.max(...peaks) || 1
  return peaks.map((p) => Math.round(8 + (p / top) * 92))
}
