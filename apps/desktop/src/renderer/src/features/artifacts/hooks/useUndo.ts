import { useRef, useState } from 'react'
import { queryClient } from '@renderer/lib/query'
import { artifactsApi } from '@renderer/queries/artifacts'
import type { Undo } from '../types'

/** Deleting happens at once; Undo brings the frames back for a few seconds after. */
export function useUndo({
  projectId,
  setError
}: {
  projectId: string
  setError: (error: string | null) => void
}): {
  undo: Undo | null
  setUndo: (u: Undo | null) => void
  undoTimerRef: React.RefObject<ReturnType<typeof setTimeout> | undefined>
  restore: () => Promise<void>
} {
  const [undo, setUndo] = useState<{
    ids: string[]
    label: string
    /** A tidy: where the frames were, to put them back. */
    places?: Record<string, { x: number; y: number }>
  } | null>(null)
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const restore = async (): Promise<void> => {
    if (!undo) return
    const ids = undo.ids
    setUndo(null)
    if (undo.places) {
      const res = await artifactsApi().arrange(projectId, undo.places)
      if (!res.success) setError(res.error.message)
      void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
      return
    }
    for (const id of ids) {
      const res = await artifactsApi().restore(projectId, id)
      if (!res.success) setError(res.error.message)
    }
    void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
  }
  return { undo, setUndo, undoTimerRef, restore }
}
