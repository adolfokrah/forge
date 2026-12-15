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
export const FLAT_WAVE = Array.from({ length: 56 }, () => 18)

/**
 * A sound's waveform as bar heights (14–100%), the way voice notes draw it: the energy
 * (RMS) of each of `count` equal slices, spread from the quietest slice to the loudest so
 * the shape shows even in loud music.
 */
export function wavePeaks(samples: Float32Array, count = 56): number[] {
  if (!samples.length) return FLAT_WAVE
  const size = Math.max(1, Math.floor(samples.length / count))
  const energy = Array.from({ length: count }, (_, b) => {
    let sum = 0
    let n = 0
    const end = Math.min(samples.length, (b + 1) * size)
    for (let i = b * size; i < end; i++) {
      sum += samples[i] * samples[i]
      n++
    }
    return n ? Math.sqrt(sum / n) : 0
  })
  const top = Math.max(...energy)
  if (!top) return energy.map(() => 14)
  const low = Math.min(...energy)
  const range = top - low || top
  return energy.map((e) => Math.round(14 + Math.pow((e - low) / range, 0.8) * 86))
}

/** Playback speeds the video player offers. */
export const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const

/** How much is loaded ahead of `time`, 0 to 1 of the whole, from the media's buffered ranges. */
export function bufferedTo(
  ranges: { start: number; end: number }[],
  time: number,
  duration: number
): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0
  const range = ranges.find((r) => r.start <= time && time <= r.end)
  return Math.min(1, (range?.end ?? time) / duration)
}

/** "1×", "1.25×": a speed as the menu shows it. */
export function speedLabel(rate: number): string {
  return `${rate}×`
}

/** What a key does to the video player, or null when it's not one of its keys. */
export function playerKey(
  key: string
):
  { kind: 'toggle' } | { kind: 'skip'; by: number } | { kind: 'mute' } | { kind: 'expand' } | null {
  if (key === ' ' || key === 'k') return { kind: 'toggle' }
  if (key === 'ArrowRight' || key === 'l') return { kind: 'skip', by: 5 }
  if (key === 'ArrowLeft' || key === 'j') return { kind: 'skip', by: -5 }
  if (key === 'm') return { kind: 'mute' }
  if (key === 'f') return { kind: 'expand' }
  return null
}

/** How many loudness readings per second the live waveform keeps. */
export const ENVELOPE_RATE = 30

/**
 * The sound's loudness over time, ENVELOPE_RATE readings a second, 0 (quietest) to 1
 * (loudest): what makes the bars move with the music while it plays.
 */
export function envelopeOf(samples: Float32Array, sampleRate: number): number[] {
  const size = Math.max(1, Math.round(sampleRate / ENVELOPE_RATE))
  const out: number[] = []
  for (let start = 0; start < samples.length; start += size) {
    let sum = 0
    const end = Math.min(samples.length, start + size)
    for (let i = start; i < end; i++) sum += samples[i] * samples[i]
    out.push(Math.sqrt(sum / (end - start)))
  }
  const top = Math.max(0, ...out)
  return top ? out.map((v) => v / top) : out
}

/** The loudness at `seconds` into the sound, 0–1. */
export function levelAt(envelope: number[], seconds: number): number {
  if (!envelope.length) return 0
  const i = Math.min(envelope.length - 1, Math.max(0, Math.floor(seconds * ENVELOPE_RATE)))
  return envelope[i]
}

/**
 * A bar's height while the sound plays: bars near the play position grow and shrink with
 * how loud it is right now (strongest at the position, fading over a few bars).
 */
export function liveHeight(base: number, bar: number, playBar: number, level: number): number {
  const distance = Math.abs(bar - playBar)
  if (distance > 3) return base
  const pull = (1 - distance / 4) * level
  return Math.min(100, Math.round(base * (0.7 + 0.8 * pull)))
}

/** A media file's name from its address: the last part of the path, decoded. */
export function mediaName(src: string): string {
  const last = src.split(/[?#]/)[0].split('/').pop() ?? src
  try {
    return decodeURIComponent(last)
  } catch {
    return last
  }
}
