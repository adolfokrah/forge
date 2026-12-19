/** Splits 16 kHz audio into pieces the model accepts, cutting at the quietest moment near each end. */
export function splitAudio(pcm: Float32Array, rate: number, maxMs: number): Float32Array[] {
  const max = Math.max(rate, Math.floor((maxMs / 1000) * rate))
  const frame = Math.floor(rate / 20) // 50 ms
  const look = rate * 3 // search the last 3 s of each piece for a pause
  const parts: Float32Array[] = []
  let start = 0
  while (pcm.length - start > max) {
    let cut = start + max
    let quietest = Infinity
    for (
      let at = start + max - frame;
      at >= Math.max(start + max - look, start + frame);
      at -= frame
    ) {
      let energy = 0
      for (let i = at; i < at + frame; i++) energy += pcm[i] * pcm[i]
      if (energy < quietest) {
        quietest = energy
        cut = at + Math.floor(frame / 2)
      }
    }
    parts.push(pcm.subarray(start, cut))
    start = cut
  }
  if (pcm.length > start) parts.push(pcm.subarray(start))
  return parts
}

/** Joins transcribed pieces with single spaces. */
export const joinText = (parts: string[]): string =>
  parts
    .map((p) => p.trim())
    .filter(Boolean)
    .join(' ')
