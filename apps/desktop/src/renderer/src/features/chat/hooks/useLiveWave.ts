import { useEffect, useState } from 'react'
import { levelAt } from '../lib/media-player'

/**
 * While a sound plays: where it is (read every frame, so the fill moves smoothly) and how
 * loud it is right now, from its decoded loudness, so the bars move with the music.
 */
export function useLiveWave(
  audio: React.RefObject<HTMLAudioElement | null>,
  playing: boolean,
  envelope: number[]
): { time: number | null; level: number } {
  const [live, setLive] = useState<{ time: number | null; level: number }>({
    time: null,
    level: 0
  })
  useEffect(() => {
    if (!playing) {
      const t = setTimeout(() => setLive((l) => ({ ...l, level: 0 })), 0)
      return () => clearTimeout(t)
    }
    let frame = 0
    const tick = (): void => {
      const now = audio.current?.currentTime ?? 0
      setLive({ time: now, level: levelAt(envelope, now) })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [audio, playing, envelope])
  return live
}
