import { useState } from 'react'
import type { ArtifactNote, ArtifactNoteKind } from '@shared/models'

/** The note being written or changed: its kind and its text (an opened note starts with its own). */
export function useNotePopover(note?: ArtifactNote): {
  kind: ArtifactNoteKind
  setKind: (kind: ArtifactNoteKind) => void
  text: string
  setText: (text: string) => void
} {
  const [kind, setKind] = useState<ArtifactNoteKind>(note?.kind ?? 'animation')
  const [text, setText] = useState(note?.text ?? '')
  return { kind, setKind, text, setText }
}
