import { useMemo, useState } from 'react'
import type { ChangeBase, FileChange, ProjectChanges } from '@shared/models'
import { useBaseFile, useProjectChanges } from '@renderer/queries/code'
import type { OpenFile } from './useOpenFiles'

const NO_CHANGES: ProjectChanges = { base: null, files: [] }

/** What changed in the project, the open file's change, and what it's compared with. */
export function useFileChanges(
  projectId: string,
  current: OpenFile | null
): {
  base: ChangeBase
  setBase: (base: ChangeBase) => void
  showDiff: boolean
  setShowDiff: (update: (v: boolean) => boolean) => void
  byPath: Map<string, FileChange['status']>
  status: FileChange['status'] | undefined
  compareWith: { text: string | null } | null
} {
  // Change markers: what changed since the version before the AI's latest reply (or the
  // last saved version), refreshed whenever files or versions change.
  const [base, setBase] = useState<ChangeBase>('reply')
  const [showDiff, setShowDiff] = useState(false)
  const changes = useProjectChanges(projectId, base).data ?? NO_CHANGES

  const byPath = useMemo(
    () => new Map(changes.files.map((f) => [f.path, f.status] as const)),
    [changes]
  )
  const status = current ? byPath.get(current.path) : undefined

  // The open file as it was in the base version (only for changed files; new files have
  // no base, they're all added).
  const baseText = useBaseFile(projectId, changes, current, status).data
  const hasCurrent = !!current
  const compareWith = useMemo(
    () =>
      hasCurrent && status === 'added'
        ? { text: null }
        : hasCurrent && status && baseText !== undefined
          ? { text: baseText }
          : null,
    [hasCurrent, status, baseText]
  )

  return { base, setBase, showDiff, setShowDiff, byPath, status, compareWith }
}
