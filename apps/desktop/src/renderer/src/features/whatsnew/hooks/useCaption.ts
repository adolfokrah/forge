import { useRef, useState } from 'react'
import { captionAt, type Caption } from '../lib/captions'

/** The caption for a playing clip: follows its time, and starts over when it loops. */
export function useCaption(captions: Caption[]): {
  videoRef: React.RefObject<HTMLVideoElement | null>
  caption: string
  follow: () => void
} {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [caption, setCaption] = useState(captions[0]?.text ?? '')
  const follow = (): void => setCaption(captionAt(captions, videoRef.current?.currentTime ?? 0))
  return { videoRef, caption, follow }
}
