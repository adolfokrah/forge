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

/**
 * Bar heights (25–95%) for a sound's waveform. The real wave isn't decoded; the bars
 * come from its name, so the same file always draws the same shape.
 */
export function waveBars(seed: string, count = 28): number[] {
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return Array.from({ length: count }, () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)
    return 25 + ((h >>> 0) % 71)
  })
}
