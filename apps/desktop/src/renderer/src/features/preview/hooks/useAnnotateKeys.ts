import { useEffect } from 'react'
import type { TypingNote, Shape } from '../types'

/** Escape cancels drawing (unless a note is being typed); ⌘Z undoes the last mark. */
export function useAnnotateKeys(
  onCancel: () => void,
  typing: TypingNote | null,
  setShapes: React.Dispatch<React.SetStateAction<Shape[]>>
): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && !typing) onCancel()
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') setShapes((s) => s.slice(0, -1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel, typing, setShapes])
}
