import { useEffect, useState } from 'react'
import { mediaBytes } from '@renderer/queries/media'
import { FLAT_WAVE, envelopeOf, wavePeaks } from '../lib/media-player'

/** What decoding a sound gives: its waveform, its loudness over time and its true length. */
interface Wave {
  bars: number[]
  envelope: number[]
  duration: number
}

// Each sound is decoded once per session, however often its message redraws.
const decoded = new Map<string, Promise<Wave | null>>()

function decode(src: string): Promise<Wave | null> {
  let job = decoded.get(src)
  if (!job) {
    job = mediaBytes(src)
      .then(async (bytes) => {
        if (!bytes) return null
        const ctx = new AudioContext()
        try {
          const audio = await ctx.decodeAudioData(bytes)
          const samples = audio.getChannelData(0)
          return {
            bars: wavePeaks(samples),
            envelope: envelopeOf(samples, audio.sampleRate),
            duration: audio.duration
          }
        } finally {
          void ctx.close()
        }
      })
      .catch(() => null)
    decoded.set(src, job)
  }
  return job
}

/**
 * A sound's real waveform and length, decoded from its file. Until then (or if it can't be
 * decoded) a flat line, and the length the player reports.
 */
export function useWaveform(src: string): Wave {
  const [wave, setWave] = useState<Wave>({ bars: FLAT_WAVE, envelope: [], duration: NaN })
  useEffect(() => {
    let live = true
    void decode(src).then((w) => {
      if (live && w) setWave(w)
    })
    return () => {
      live = false
    }
  }, [src])
  return wave
}
