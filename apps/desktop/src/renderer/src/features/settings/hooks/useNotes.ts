import { useState } from 'react'
import { setProjectNotes } from '@renderer/queries/settings'

/** The project's notes for the AI, whether they're saved, and saving them. */
export function useNotes(
  projectId: string,
  initial: string
): {
  notes: string
  setNotes: (notes: string) => void
  isSaved: boolean
  save: () => Promise<void>
} {
  const [notes, setNotes] = useState(initial)
  const [saved, setSaved] = useState(initial)

  const save = async (): Promise<void> => {
    const res = await setProjectNotes(projectId, notes)
    if (res.success) setSaved(notes)
  }

  return { notes, setNotes, isSaved: notes === saved, save }
}
