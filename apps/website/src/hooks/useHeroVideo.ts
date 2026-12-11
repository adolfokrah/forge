import { useEffect, useRef } from 'react'

/** Plays the hero video, or leaves it on its poster with reduced motion. */
export function useHeroVideo(): { video: React.RefObject<HTMLVideoElement | null> } {
  const video = useRef<HTMLVideoElement>(null)
  // With reduced motion, the finished frame stays still instead of playing.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) video.current?.pause()
    else void video.current?.play().catch(() => undefined)
  }, [])
  return { video }
}
