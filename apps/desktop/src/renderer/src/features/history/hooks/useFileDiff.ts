import { useState } from 'react'
import { useVersionDiff } from '@renderer/queries/history'

/** One file's change in a version: open or closed, and its diff once first opened. */
export function useFileDiff(
  projectId: string,
  hash: string,
  path: string
): { open: boolean; toggle: () => void; diff: string | null } {
  const [open, setOpen] = useState(false)
  const diff = useVersionDiff(projectId, hash, path, open)

  const toggle = (): void => setOpen((o) => !o)
  return { open, toggle, diff }
}
