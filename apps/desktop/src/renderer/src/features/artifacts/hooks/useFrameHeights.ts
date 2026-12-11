import { useRef, useState } from 'react'
import type { Artifacts } from '@shared/models'
import { queryClient } from '@renderer/lib/query'
import { artifactsApi } from '@renderer/queries/artifacts'

/** Each frame's page height, as its page reports it: frames show the whole page. */
export function useFrameHeights(projectId: string): {
  heights: Record<string, number>
  setHeights: React.Dispatch<React.SetStateAction<Record<string, number>>>
  saveHeight: (id: string, h: number) => void
} {
  const [heights, setHeights] = useState<Record<string, number>>({})
  // Saved too (once it settles), so frames below move down and nothing overlaps.
  const heightTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const saveHeight = (id: string, h: number): void => {
    clearTimeout(heightTimers.current.get(id))
    heightTimers.current.set(
      id,
      setTimeout(() => {
        // The board as it is now (this timer outlives the render that set it).
        const now = queryClient.getQueryData<Artifacts>(['artifacts', projectId])
        const f = now?.frames.find((x) => x.id === id)
        if (!f || f.fixed || Math.abs(f.h - h) <= 4) return
        void artifactsApi()
          .update(projectId, id, { h })
          .then(() => queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] }))
      }, 800)
    )
  }
  return { heights, setHeights, saveHeight }
}
