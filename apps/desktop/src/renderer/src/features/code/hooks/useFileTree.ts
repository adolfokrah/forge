import { useState } from 'react'
import type { FileNode } from '@shared/models'
import { useFileTreeQuery } from '@renderer/queries/code'

const NO_NODES: FileNode[] = []

/** The file tree: the project's files and which folders are open (refreshed as files change). */
export function useFileTree(projectId: string): {
  tree: FileNode[]
  expanded: Set<string>
  toggle: (p: string) => void
} {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['src', 'src/components']))
  const tree = useFileTreeQuery(projectId).data ?? NO_NODES
  return {
    tree,
    expanded,
    toggle: (p) =>
      setExpanded((s) => {
        const n = new Set(s)
        if (n.has(p)) n.delete(p)
        else n.add(p)
        return n
      })
  }
}
