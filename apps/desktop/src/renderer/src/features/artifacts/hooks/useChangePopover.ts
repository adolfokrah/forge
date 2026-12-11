import { useState } from 'react'

/** The change being asked for one picked element, as typed. */
export function useChangePopover(): { text: string; setText: (text: string) => void } {
  const [text, setText] = useState('')
  return { text, setText }
}
