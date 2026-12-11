import { useState } from 'react'

/** Copies text to the clipboard and says so for a moment and a half. */
export function useCopyText(): { done: boolean; copy: (text: string) => void } {
  const [done, setDone] = useState(false)
  const copy = (text: string): void => {
    void navigator.clipboard.writeText(text).then(() => {
      setDone(true)
      setTimeout(() => setDone(false), 1500)
    })
  }
  return { done, copy }
}
