import { useEffect, useRef } from 'react'
import type { VoiceInputState } from './useVoiceInput'

/**
 * Sending while voice typing (as in T3 Code): the recording stops, the final words go in
 * the box, and then the message sends with them. It only sends if the words came through,
 * and only from where Send was pressed (`owner`: the chat); switching away cancels it.
 */
export function useSendAfterVoice(
  voice: VoiceInputState,
  send: () => void,
  owner: string
): { send: () => void; onKeyDown: (e: React.KeyboardEvent, fallback: () => void) => void } {
  const waitingFor = useRef<string | null>(null)
  useEffect(() => {
    if (waitingFor.current === null) return
    if (waitingFor.current !== owner) waitingFor.current = null
    else if (voice.phase === 'idle') {
      waitingFor.current = null
      // A failed final read leaves the draft as it is, unsent.
      if (!voice.error) send()
    }
  })
  const sendOrWait = (): void => {
    if (voice.phase === 'idle') return send()
    if (voice.phase === 'starting') return
    waitingFor.current = owner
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
