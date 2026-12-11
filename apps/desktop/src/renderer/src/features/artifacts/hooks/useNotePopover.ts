import { useState } from 'react'
import type { ArtifactNoteKind } from '@shared/models'

/** The note being pinned: its kind and its text. */
export function useNotePopover(): {
  kind: ArtifactNoteKind
  setKind: (kind: ArtifactNoteKind) => void
  text: string
  setText: (text: string) => void
} {
  const [kind, setKind] = useState<ArtifactNoteKind>('animation')
  const [text, setText] = useState('')
  return { kind, setKind, text, setText }
}
