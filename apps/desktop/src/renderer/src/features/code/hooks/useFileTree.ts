import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { FileNode } from '@shared/models'
import { useFileTreeQuery } from '@renderer/queries/code'

const NO_NODES: FileNode[] = []

/** The explorer: the project's files, which folders are open, and refreshing the Code tab. */
export function useFileTree(projectId: string): {
  tree: FileNode[]
  expanded: Set<string>
  toggle: (p: string) => void
  refresh: () => void
} {
  const client = useQueryClient()
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['src', 'src/components']))
  const tree = useFileTreeQuery(projectId).data ?? NO_NODES
  const refresh = (): void => void client.invalidateQueries({ queryKey: ['code', projectId] })
  return {
    tree,
    expanded,
    toggle: (p) =>
      setExpanded((s) => {
        const n = new Set(s)
        if (n.has(p)) n.delete(p)
        else n.add(p)
        return n
      }),
    refresh
  }
}
