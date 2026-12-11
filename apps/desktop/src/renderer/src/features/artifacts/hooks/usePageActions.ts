import { useState } from 'react'
import type { ArtifactFrame, Artifacts } from '@shared/models'
import { queryClient } from '@renderer/lib/query'
import { artifactsApi, type PageChange } from '@renderer/queries/artifacts'
import { SYSTEM_PAGES } from '../lib/constants'
import { isStyleFrame } from '../lib/frames'
import type { Undo } from '../types'

/* ---------- pages ---------- */
/** The board's pages: move frames there, add, rename, reorder and delete them. */
export function usePageActions({
  projectId,
  pages,
  page,
  allFrames,
  showPage,
  setPageSel,
  setSelIds,
  setError,
  setHint,
  setUndo,
  undoTimerRef
}: {
  projectId: string
  pages: Artifacts['pages']
  page: string
  allFrames: ArtifactFrame[]
  showPage: (id: string) => void
  setPageSel: (id: string | null) => void
  setSelIds: (ids: string[]) => void
  setError: (error: string | null) => void
  setHint: (hint: string | null) => void
  setUndo: (u: Undo | null) => void
  undoTimerRef: React.RefObject<ReturnType<typeof setTimeout> | undefined>
}): {
  moveToPage: (ids: string[], to: string, at?: { x: number; y: number }) => Promise<void>
  pageOp: (change: PageChange) => Promise<{ id?: string; removed?: string[] } | null>
  addPage: () => Promise<void>
  newPageFor: () => Promise<string | null>
  removePage: (id: string) => Promise<void>
  confirmPage: string | null
  setConfirmPage: (id: string | null) => void
  askRemovePage: (id: string) => void
  renaming: string | null
  setRenaming: (id: string | null) => void
} {
  /**
   * Frames to another page, with their notes, keeping how they sit together, in free space
   * there (around `at` when pasted). Site style and Components take nothing.
   */
  const moveToPage = async (
    ids: string[],
    to: string,
    at?: { x: number; y: number }
  ): Promise<void> => {
    // From any page (cut on one, pasted on another), not only the one shown.
    const list = ids.filter((id) => {
      const f = allFrames.find((x) => x.id === id)
      return f && !isStyleFrame(f) && !f.id.startsWith('cmp-')
    })
    if (!list.length || SYSTEM_PAGES.includes(to)) return
    queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
      old
        ? { ...old, frames: old.frames.map((f) => (list.includes(f.id) ? { ...f, page: to } : f)) }
        : old
    )
    setSelIds([])
    const res = await artifactsApi().move(projectId, list, to, at)
    if (!res.success) setError(res.error.message)
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    const name = pages.find((p) => p.id === to)?.name ?? 'that page'
    setHint(`Moved ${list.length === 1 ? 'the frame' : `${list.length} frames`} to ${name}.`)
    setTimeout(() => setHint(null), 2500)
  }
  const pageOp = async (
    change: PageChange
  ): Promise<{ id?: string; removed?: string[] } | null> => {
    const res = await artifactsApi().pages(projectId, change)
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    if (!res.success) {
      setError(res.error.message)
      return null
    }
    return res.data
  }
  const addPage = async (): Promise<void> => {
    const made = await pageOp({
      op: 'add',
      name: `Page ${pages.filter((p) => !SYSTEM_PAGES.includes(p.id)).length + 1}`
    })
    if (made?.id) {
      showPage(made.id)
      setRenaming(made.id)
    }
  }
  /** Move to → New page: a page to move frames to; it opens to be renamed. */
  const newPageFor = async (): Promise<string | null> => {
    const made = await pageOp({
      op: 'add',
      name: `Page ${pages.filter((p) => !SYSTEM_PAGES.includes(p.id)).length + 1}`
    })
    if (!made?.id) return null
    setTimeout(() => {
      showPage(made.id!)
      setRenaming(made.id!)
    }, 0)
    return made.id
  }
  const removePage = async (id: string): Promise<void> => {
    const p = pages.find((x) => x.id === id)
    const made = await pageOp({ op: 'remove', id })
    if (!made) return
    if (id === page) setPageSel(null)
    if (made.removed?.length) {
      clearTimeout(undoTimerRef.current)
      setUndo({
        ids: made.removed,
        label: `Deleted “${p?.name ?? 'page'}” and its ${made.removed.length} frames`
      })
      undoTimerRef.current = setTimeout(() => setUndo(null), 8000)
    }
  }
  // A page with frames asks first; an empty one goes at once.
  const [confirmPage, setConfirmPage] = useState<string | null>(null)
  const askRemovePage = (id: string): void => {
    const p = pages.find((x) => x.id === id)
    if (p?.count) setConfirmPage(id)
    else void removePage(id)
  }
  const [renaming, setRenaming] = useState<string | null>(null)
  return {
    moveToPage,
    pageOp,
    addPage,
    newPageFor,
    removePage,
    confirmPage,
    setConfirmPage,
    askRemovePage,
    renaming,
    setRenaming
  }
}
