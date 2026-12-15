import { useState } from 'react'
import type { EnvVar } from '@shared/models'

/** One secret's row: showing its value, and changing or removing it. */
export function useSecretRow(
  secret: EnvVar,
  put: (key: string, value: string | null) => Promise<boolean>
): {
  shown: boolean
  toggleShown: () => void
  editing: boolean
  draft: string
  setDraft: (draft: string) => void
  startEdit: () => void
  cancelEdit: () => void
  saveEdit: (e: React.FormEvent) => Promise<void>
  remove: () => void
} {
  const [shown, setShown] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(secret.value)

  const saveEdit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (await put(secret.key, draft)) setEditing(false)
  }

  return {
    shown,
    toggleShown: () => setShown((s) => !s),
    editing,
    draft,
    setDraft,
    startEdit: () => {
      setDraft(secret.value)
      setEditing(true)
    },
    cancelEdit: () => setEditing(false),
    saveEdit,
    remove: () => void put(secret.key, null)
  }
}
