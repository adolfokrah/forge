import { useState } from 'react'
import type { ArtifactFrame, ArtifactNote, ArtifactNoteKind } from '@shared/models'
import { saveFrame } from '@renderer/queries/artifacts'
import type { NoteSpot, Tool } from '../types'

/** Notes pinned on frames for the AI: the one being pinned, adding and removing them. */
export function useNotes({
  projectId,
  frames,
  setTool,
  setSel,
  setError
}: {
  projectId: string
  frames: ArtifactFrame[]
  setTool: (t: Tool) => void
  setSel: (id: string | null) => void
  setError: (error: string | null) => void
}): {
  note: NoteSpot | null
  setNote: (n: NoteSpot | null) => void
  addNote: (kind: ArtifactNoteKind, text: string) => Promise<void>
  removeNote: (f: ArtifactFrame, id: string) => void
} {
  const [note, setNote] = useState<{
    frame: string
    x: number
    y: number
    left: number
    top: number
  } | null>(null)
  const addNote = async (kind: ArtifactNoteKind, text: string): Promise<void> => {
    const f = frames.find((x) => x.id === note?.frame)
    if (!f || !note || !text.trim()) return
    const n: ArtifactNote = {
      id: crypto.randomUUID(),
      kind,
      x: note.x,
      y: note.y,
      text: text.trim()
    }
    setNote(null)
    setTool('select')
    setSel(f.id)
    await saveFrame(projectId, f.id, { notes: [...f.notes, n] }).catch((e: Error) =>
      setError(e.message)
    )
  }
  const removeNote = (f: ArtifactFrame, id: string): void =>
    void saveFrame(projectId, f.id, { notes: f.notes.filter((n) => n.id !== id) }).catch(
      (e: Error) => setError(e.message)
    )
  return { note, setNote, addNote, removeNote }
}
