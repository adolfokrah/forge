import { useMemo, useState } from 'react'
import type { ArtifactFrame, Artifacts } from '@shared/models'
import { useArtifacts } from '@renderer/queries/artifacts'
import { SYSTEM_PAGES } from '../lib/constants'

/** The board's data, and which of its pages is shown (remembered per project). */
export function useBoardPage(
  projectId: string,
  active: boolean
): {
  data: Artifacts | null
  allFrames: ArtifactFrame[]
  pages: Artifacts['pages']
  page: string
  setPageSel: (id: string | null) => void
  showPage: (id: string) => void
  frames: ArtifactFrame[]
} {
  const data = useArtifacts(projectId, active)
  const allFrames = useMemo(() => data?.frames ?? [], [data])
  // Pages of the board, like a design tool's pages: one is shown at a time (remembered).
  const pages = useMemo(() => data?.pages ?? [], [data])
  const pageKey = `forge.artifacts.page.${projectId}`
  const [pageSel, setPageSel] = useState<string | null>(() => {
    try {
      return localStorage.getItem(pageKey)
    } catch {
      return null
    }
  })
  const page =
    (pages.some((p) => p.id === pageSel) ? pageSel : null) ??
    (pages.find((p) => !SYSTEM_PAGES.includes(p.id)) ?? pages[0])?.id ??
    'page-1'
  const showPage = (id: string): void => {
    setPageSel(id)
    try {
      localStorage.setItem(pageKey, id)
    } catch {
      // Not remembered this time.
    }
  }
  const frames = useMemo(() => allFrames.filter((f) => f.page === page), [allFrames, page])
  return { data, allFrames, pages, page, setPageSel, showPage, frames }
}
