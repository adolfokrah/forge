import { useEffect, useRef } from 'react'
import type { VoiceInputState } from './useVoiceInput'

/**
 * Sending while voice typing (as in T3 Code): the recording stops, the final words go in
 * the box, and then the message sends with them. Nothing is written back afterwards.
 */
export function useSendAfterVoice(
  voice: VoiceInputState,
  send: () => void
): { send: () => void; onKeyDown: (e: React.KeyboardEvent, fallback: () => void) => void } {
  const waiting = useRef(false)
  useEffect(() => {
    if (voice.phase === 'idle' && waiting.current) {
      waiting.current = false
      send()
    }
  })
  const sendOrWait = (): void => {
    if (voice.phase === 'idle') return send()
    waiting.current = true
    voice.finish()
  }
  return {
    send: sendOrWait,
    onKeyDown: (e, fallback) => {
      if (voice.phase !== 'idle' && e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        sendOrWait()
      } else fallback()
    }
  }
}
