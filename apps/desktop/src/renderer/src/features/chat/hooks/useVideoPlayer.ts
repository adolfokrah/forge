import { useCallback, useEffect, useRef, useState } from 'react'
import { bufferedTo, playerKey } from '../lib/media-player'

/** The video element's events the player listens to. */
export interface VideoEvents {
  onLoadedMetadata: React.ReactEventHandler<HTMLVideoElement>
  onTimeUpdate: React.ReactEventHandler<HTMLVideoElement>
  onProgress: React.ReactEventHandler<HTMLVideoElement>
  onDurationChange: React.ReactEventHandler<HTMLVideoElement>
  onPlay: () => void
  onPause: () => void
  onEnded: () => void
  onVolumeChange: React.ReactEventHandler<HTMLVideoElement>
}

/** The video player's state and what its controls do. */
export interface VideoPlayer {
  /** Callback ref for the <video>. */
  setVideo: (el: HTMLVideoElement | null) => void
  events: VideoEvents
  started: boolean
  playing: boolean
  current: number
  duration: number
  buffered: number
  volume: number
  muted: boolean
  rate: number
  /** Whether it can open large in Forge's video viewer (not when it's already there). */
  canExpand: boolean
  canPip: boolean
  /** Width / height, once known. */
  aspect: number
  /** The controls show while paused, and for a moment after the pointer moves. */
  controlsShown: boolean
  toggle: () => void
  seek: (seconds: number) => void
  setVolume: (v: number) => void
  toggleMute: () => void
  setRate: (rate: number) => void
  expand: () => void
  togglePip: () => void
  onPointerMove: () => void
  onKeyDown: (e: React.KeyboardEvent) => void
}

/** Forge's own video player around a <video>: playback, seeking, sound, speed, PiP, and opening large. */
export function useVideoPlayer({
  onExpand,
  startAt = 0,
  autoPlay = false
}: {
  /** Opens it in the viewer from the given second. */
  onExpand?: (at: number) => void
  /** Start from here (the viewer carries on where the chat's player was). */
  startAt?: number
  autoPlay?: boolean
} = {}): VideoPlayer {
  // The <video> is changed directly (time, volume, speed), so it's held in a ref.
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const setVideo = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el
  }, [])
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(NaN)
  const [buffered, setBuffered] = useState(0)
  const [volume, setVol] = useState(1)
  const [muted, setMuted] = useState(false)
  const [rate, setRateState] = useState(1)
  const [aspect, setAspect] = useState(16 / 9)
  // When the pointer last moved over the video (0: not lately); the controls hide after a moment.
  const [movedAt, setMovedAt] = useState(0)

  useEffect(() => {
    if (!movedAt) return
    const t = setTimeout(() => setMovedAt(0), 2200)
    return () => clearTimeout(t)
  }, [movedAt])

  const ranges = (el: HTMLVideoElement): { start: number; end: number }[] =>
    Array.from({ length: el.buffered.length }, (_, i) => ({
      start: el.buffered.start(i),
      end: el.buffered.end(i)
    }))

  const toggle = (): void => {
    const el = videoRef.current
    if (!el) return
    if (el.paused || el.ended) void el.play().catch(() => undefined)
    else el.pause()
  }
  const seek = (seconds: number): void => {
    const el = videoRef.current
    if (!el || !Number.isFinite(el.duration)) return
    el.currentTime = Math.min(el.duration, Math.max(0, seconds))
  }
  // Large means Forge's viewer, not the system's full screen (which leaves the window behind).
  const expand = (): void => {
    const el = videoRef.current
    if (!el || !onExpand) return
    el.pause()
    onExpand(el.currentTime)
  }
  const toggleMute = (): void => {
    const el = videoRef.current
    if (el) el.muted = !el.muted
  }

  return {
    setVideo,
    events: {
      onLoadedMetadata: (e) => {
        const el = e.currentTarget
        setDuration(el.duration)
        if (el.videoWidth && el.videoHeight) setAspect(el.videoWidth / el.videoHeight)
        if (startAt > 0) el.currentTime = startAt
        if (autoPlay) void el.play().catch(() => undefined)
      },
      onDurationChange: (e) => setDuration(e.currentTarget.duration),
      onTimeUpdate: (e) => {
        const el = e.currentTarget
        setCurrent(el.currentTime)
        setBuffered(bufferedTo(ranges(el), el.currentTime, el.duration))
      },
      onProgress: (e) => {
        const el = e.currentTarget
        setBuffered(bufferedTo(ranges(el), el.currentTime, el.duration))
      },
      onPlay: () => {
        setStarted(true)
        setPlaying(true)
      },
      onPause: () => setPlaying(false),
      onEnded: () => setPlaying(false),
      onVolumeChange: (e) => {
        setVol(e.currentTarget.volume)
        setMuted(e.currentTarget.muted)
      }
    },
    started,
    playing,
    current,
    duration,
    buffered,
    volume,
    muted,
    rate,
    canExpand: !!onExpand,
    canPip: typeof document !== 'undefined' && document.pictureInPictureEnabled,
    aspect,
    controlsShown: !playing || movedAt > 0,
    toggle,
    seek,
    setVolume: (v) => {
      const el = videoRef.current
      if (!el) return
      el.volume = v
      el.muted = v === 0
    },
    toggleMute,
    setRate: (r) => {
      const el = videoRef.current
      if (el) el.playbackRate = r
      setRateState(r)
    },
    expand,
    togglePip: () => {
      const el = videoRef.current
      if (!el) return
      if (document.pictureInPictureElement) void document.exitPictureInPicture()
      else void el.requestPictureInPicture().catch(() => undefined)
    },
    onPointerMove: () => setMovedAt(Date.now()),
    onKeyDown: (e) => {
      const k = playerKey(e.key)
      if (!k) return
      e.preventDefault()
      if (k.kind === 'toggle') toggle()
      else if (k.kind === 'skip') seek((videoRef.current?.currentTime ?? 0) + k.by)
      else if (k.kind === 'mute') toggleMute()
      else expand()
    }
  }
}
