import { useState } from 'react'

/** A short note in the address bar that clears itself after a moment. */
export function useFlashNote(): { note: string | null; flash: (text: string) => void } {
  const [note, setNote] = useState<string | null>(null)
  const flash = (text: string): void => {
    setNote(text)
    setTimeout(() => setNote(null), 2500)
  }
  return { note, flash }
}
