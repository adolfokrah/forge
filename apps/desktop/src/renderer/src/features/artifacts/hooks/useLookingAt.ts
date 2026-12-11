import { useEffect } from 'react'
import { artifactsApi } from '@renderer/queries/artifacts'
import type { View } from '../types'

/** Tell Forge where the board is looking, so frames the AI makes land in view. */
export function useLookingAt({
  active,
  projectId,
  page,
  view,
  board
}: {
  active: boolean
  projectId: string
  page: string
  view: View
  board: React.RefObject<HTMLDivElement | null>
}): void {
  useEffect(() => {
    if (!active) return
    const t = setTimeout(() => {
      const r = board.current?.getBoundingClientRect()
      if (r)
        artifactsApi().looking(
          projectId,
          { x: (r.width / 2 - view.x) / view.z, y: (r.height / 2 - view.y) / view.z },
          page
        )
    }, 400)
    return () => clearTimeout(t)
  }, [view, active, projectId, page, board])
}
