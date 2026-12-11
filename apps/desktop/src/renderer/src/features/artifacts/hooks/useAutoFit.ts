import { useEffect, useRef } from 'react'
import type { ArtifactFrame } from '@shared/models'

/** Brings frames into view: everything at first, then frames the AI adds, then each page shown. */
export function useAutoFit({
  active,
  allFrames,
  frames,
  page,
  showPage,
  fit,
  setSel
}: {
  active: boolean
  allFrames: ArtifactFrame[]
  frames: ArtifactFrame[]
  page: string
  showPage: (id: string) => void
  fit: (list?: ArtifactFrame[]) => void
  setSel: (id: string | null) => void
}): void {
  // The first time the board shows, fit everything. After that, frames the AI adds are
  // brought into view (with the rest of their group) as they arrive.
  const known = useRef<Set<string> | null>(null)
  useEffect(() => {
    if (!active || !allFrames.length) return
    const seen = known.current
    known.current = new Set(allFrames.map((f) => f.id))
    const added = seen ? allFrames.filter((f) => !seen.has(f.id)) : frames
    if (!added.length) return
    // New frames on another page: show that page.
    const onPage = added[0].page
    const here = allFrames.filter((f) => f.page === onPage)
    const groups = new Set(added.map((f) => f.group))
    const focus = seen ? here.filter((f) => groups.has(f.group)) : here
    const t = setTimeout(() => {
      if (seen && onPage !== page) showPage(onPage)
      fit(focus)
    }, 0)
    if (seen && added.length === 1) setSel(added[0].id)
    return () => clearTimeout(t)
  }, [allFrames, active]) // eslint-disable-line react-hooks/exhaustive-deps
  // Switching pages: fit what's on the new one.
  const pageSeen = useRef(page)
  useEffect(() => {
    if (pageSeen.current === page) return
    pageSeen.current = page
    const t = setTimeout(() => fit(frames), 0)
    return () => clearTimeout(t)
  }, [page]) // eslint-disable-line react-hooks/exhaustive-deps
}
