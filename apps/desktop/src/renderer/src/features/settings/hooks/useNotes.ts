import { useState } from 'react'
import { setProjectNotes } from '@renderer/queries/settings'

/** The project's notes for the AI, what was last saved, and saving them. */
export function useNotes(
  projectId: string,
  initial: string
): {
  notes: string
  setNotes: (notes: string) => void
  saved: string
  savedAt: number | null
  save: () => Promise<void>
} {
  const [notes, setNotes] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [savedAt, setSavedAt] = useState<number | null>(null)

  const save = async (): Promise<void> => {
    const res = await setProjectNotes(projectId, notes)
    if (res.success) {
      setSaved(notes)
      setSavedAt(Date.now())
    }
  }

  return { notes, setNotes, saved, savedAt, save }
}
