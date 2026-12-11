import { useEffect, useRef, useState } from 'react'
import { queryClient } from '@renderer/lib/query'
import { artifactsApi } from '@renderer/queries/artifacts'
import type { Building, Rect } from '../types'

/** Build this: the dialog, and after it the frame is "Building" until the reply ends. */
export function useBuild({
  projectId,
  lastStatus,
  pictureOf
}: {
  projectId: string
  lastStatus: string | null
  pictureOf: (frameId: string, rect: Rect | null) => Promise<Uint8Array | null>
}): {
  building: Building | null
  setBuilding: (b: Building | null) => void
  openBuild: (all: string[]) => Promise<void>
  onBuilt: (ids: string[]) => void
} {
  const [building, setBuilding] = useState<{ ids: string[]; image: Uint8Array | null } | null>(null)
  /** Build this: a picture of the frame first (the dialog covers the board), for the chip. */
  const openBuild = async (all: string[]): Promise<void> => {
    // Component sheets aren't built: the Components button syncs them with the site.
    const ids = all.filter((id) => !id.startsWith('cmp-'))
    if (!ids.length) return
    const image = await pictureOf(ids[0], null)
    setBuilding({ ids, image })
  }

  /* ---------- after Build this: the frame is "Building" until the reply ends ---------- */
  const pending = useRef<string[] | null>(null)
  useEffect(() => {
    if (!pending.current || lastStatus === 'working') return
    const ids = pending.current
    pending.current = null
    const build =
      lastStatus === 'done' ? { state: 'built' as const, at: new Date().toISOString() } : null
    void Promise.all(ids.map((id) => artifactsApi().update(projectId, id, { build }))).then(() =>
      queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    )
  }, [lastStatus, projectId])
  const onBuilt = (ids: string[]): void => {
    pending.current = ids
  }
  return { building, setBuilding, openBuild, onBuilt }
}
