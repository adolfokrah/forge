import { useRef, useState } from 'react'

/** The media element's events the player listens to. */
interface PlayerEvents {
  onLoadedMetadata: React.ReactEventHandler<HTMLMediaElement>
  onTimeUpdate: React.ReactEventHandler<HTMLMediaElement>
  onPlay: () => void
  onPause: () => void
}

/**
 * The chat's own play button, time and progress around a native video or audio element,
 * which still does the playing. `started` turns on the video's native controls.
 */
export function useMediaPlayer<T extends HTMLMediaElement>(
  /** The length when the element can't tell (a streamed sound reports Infinity). */
  knownDuration = NaN
): {
  ref: React.RefObject<T | null>
  events: PlayerEvents
  started: boolean
  playing: boolean
  current: number
  duration: number
  toggle: () => void
  seekAt: (e: React.MouseEvent<HTMLElement>) => void
} {
  const ref = useRef<T>(null)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(NaN)
  const toggle = (): void => {
    const el = ref.current
    if (!el) return
    if (el.paused) void el.play().catch(() => undefined)
    else el.pause()
  }
  const seekAt = (e: React.MouseEvent<HTMLElement>): void => {
    const el = ref.current
    const length = el && Number.isFinite(el.duration) ? el.duration : knownDuration
    if (!el || !Number.isFinite(length)) return
    const box = e.currentTarget.getBoundingClientRect()
    el.currentTime = ((e.clientX - box.left) / box.width) * length
  }
  return {
    ref,
    events: {
      onLoadedMetadata: (e) => setDuration(e.currentTarget.duration),
      onTimeUpdate: (e) => setCurrent(e.currentTarget.currentTime),
      onPlay: () => {
        setStarted(true)
        setPlaying(true)
      },
      onPause: () => setPlaying(false)
    },
    started,
    playing,
    current,
    duration: Number.isFinite(duration) ? duration : knownDuration,
    toggle,
    seekAt
  }
}
