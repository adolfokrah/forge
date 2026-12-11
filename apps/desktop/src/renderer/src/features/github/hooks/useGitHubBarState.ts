import { useState } from 'react'
import type { GitHubBarState, GitHubDialog } from '../types'

/** The GitHub bar's own state: the open dialog, a conflict, busy, a short note, the save button. */
export function useGitHubBarState(): GitHubBarState {
  const [dialog, setDialog] = useState<GitHubDialog>(null)
  const [conflict, setConflict] = useState<string[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const [saveAnchor, setSaveAnchor] = useState<HTMLElement | null>(null)

  const flash = (t: string): void => {
    setNote(t)
    setTimeout(() => setNote(null), 4000)
  }

  return {
    dialog,
    setDialog,
    conflict,
    setConflict,
    busy,
    setBusy,
    note,
    flash,
    saveAnchor,
    setSaveAnchor
  }
}
