import { useEffect, useRef } from 'react'
import type { Artifacts } from '@shared/models'
import { queryClient } from '@renderer/lib/query'
import { artifactsApi } from '@renderer/queries/artifacts'
import type { Undo } from '../types'

/** Tidy up: a row per group on this page, big frames first, even gaps (Undo puts it back). */
export function useTidy({
  projectId,
  page,
  data,
  fit,
  setError,
  setUndo,
  undoTimerRef
}: {
  projectId: string
  page: string
  data: Artifacts | null
  fit: () => void
  setError: (error: string | null) => void
  setUndo: (u: Undo | null) => void
  undoTimerRef: React.RefObject<ReturnType<typeof setTimeout> | undefined>
}): { tidy: () => Promise<void> } {
  const tidy = async (): Promise<void> => {
    const res = await artifactsApi().tidy(projectId, page)
    if (!res.success) return setError(res.error.message)
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    const ids = Object.keys(res.data)
    if (!ids.length) return
    clearTimeout(undoTimerRef.current)
    setUndo({ ids, label: 'Tidied this page', places: res.data })
    undoTimerRef.current = setTimeout(() => setUndo(null), 8000)
    refit.current = true
  }
  // After a tidy, fit the view to the new layout once it's on the board.
  const refit = useRef(false)
  useEffect(() => {
    if (!refit.current) return
    refit.current = false
    fit()
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps
  return { tidy }
}
