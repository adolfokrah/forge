import { useState } from 'react'
import type { ArtifactFrame, ArtifactNote, ArtifactNoteKind } from '@shared/models'
import { saveFrame } from '@renderer/queries/artifacts'
import type { NoteSpot, Tool, View } from '../types'

/** Notes pinned on frames for the AI: the one being pinned or opened, adding, changing and removing them. */
export function useNotes({
  projectId,
  frames,
  view,
  setTool,
  setSel,
  setError
}: {
  projectId: string
  frames: ArtifactFrame[]
  view: View
  setTool: (t: Tool) => void
  setSel: (id: string | null) => void
  setError: (error: string | null) => void
}): {
  note: NoteSpot | null
  setNote: (n: NoteSpot | null) => void
  addNote: (kind: ArtifactNoteKind, text: string) => Promise<void>
  removeNote: (f: ArtifactFrame, id: string) => void
  openNote: (f: ArtifactFrame, n: ArtifactNote) => void
  deleteOpenNote: () => void
} {
  const [note, setNote] = useState<NoteSpot | null>(null)
  /** Pins the note being written, or saves the one opened with its new text. */
  const addNote = async (kind: ArtifactNoteKind, text: string): Promise<void> => {
    const f = frames.find((x) => x.id === note?.frame)
    if (!f || !note || !text.trim()) return
    const n: ArtifactNote = {
      id: note.note?.id ?? crypto.randomUUID(),
      kind,
      x: note.x,
      y: note.y,
      text: text.trim()
    }
    const notes = note.note ? f.notes.map((x) => (x.id === n.id ? n : x)) : [...f.notes, n]
    setNote(null)
    setTool('select')
    setSel(f.id)
    await saveFrame(projectId, f.id, { notes }).catch((e: Error) => setError(e.message))
  }
  const removeNote = (f: ArtifactFrame, id: string): void =>
    void saveFrame(projectId, f.id, { notes: f.notes.filter((n) => n.id !== id) }).catch(
      (e: Error) => setError(e.message)
    )
  /** A pinned note clicked: its popover opens beside it. */
  const openNote = (f: ArtifactFrame, n: ArtifactNote): void =>
    setNote({
      frame: f.id,
      x: n.x,
      y: n.y,
      left: view.x + (f.x + n.x) * view.z + 16,
      top: view.y + (f.y + n.y) * view.z + 10,
      note: n
    })
  /** Delete in the popover: the opened note goes; a new one is just not pinned. */
  const deleteOpenNote = (): void => {
    const f = frames.find((x) => x.id === note?.frame)
    if (f && note?.note) removeNote(f, note.note.id)
    setNote(null)
  }
  return { note, setNote, addNote, removeNote, openNote, deleteOpenNote }
}
