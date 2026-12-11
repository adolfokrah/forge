import { useState } from 'react'
import { useFileReads } from '@renderer/queries/code'

/** A file open in a tab: its text, or why it couldn't be read. */
export interface OpenFile {
  path: string
  value: string
  error: string | null
}

/** The editor's tabs: which files are open, their contents, and the active one. */
export function useOpenFiles(projectId: string): {
  files: OpenFile[]
  active: string | null
  setActive: (path: string | null) => void
  current: OpenFile | null
  open: (path: string) => void
  close: (path: string) => void
} {
  // Open tabs; the main page opens first so the editor is never empty. Their contents are
  // queries, refreshed when files change on disk (lib/query-events.ts).
  const [openPaths, setOpenPaths] = useState<string[]>(['src/App.tsx'])
  const [active, setActive] = useState<string | null>('src/App.tsx')
  const reads = useFileReads(projectId, openPaths)
  // A tab shows once its file has been read.
  const files: OpenFile[] = openPaths.flatMap((path, i) => {
    const read = reads[i]?.data
    return read ? [{ path, ...read }] : []
  })

  const open = (path: string): void => {
    setActive(path)
    setOpenPaths((ps) => (ps.includes(path) ? ps : [...ps, path]))
  }

  const close = (path: string): void => {
    const remaining = files.filter((f) => f.path !== path)
    setOpenPaths((ps) => ps.filter((p) => p !== path))
    if (active === path) setActive(remaining[remaining.length - 1]?.path ?? null)
  }

  const current = files.find((f) => f.path === active) ?? null
  return { files, active, setActive, current, open, close }
}
