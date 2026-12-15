import { useState } from 'react'
import { useVersionDiff } from '@renderer/queries/history'

/** One file's change in a version: open or closed (the first starts open), and its diff once opened. */
export function useFileDiff(
  projectId: string,
  hash: string,
  path: string,
  startOpen = false
): { open: boolean; setOpen: (open: boolean) => void; diff: string | null } {
  const [open, setOpen] = useState(startOpen)
  const diff = useVersionDiff(projectId, hash, path, open)
  return { open, setOpen, diff }
}
