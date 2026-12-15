import type { Artifacts } from '@shared/models'
import { queryClient } from '@renderer/lib/query'
import { saveFrame } from '@renderer/queries/artifacts'

/** The selection bar's size menu: sets a frame's width (its page fits the new width). */
export function useFrameWidth({
  projectId,
  setError
}: {
  projectId: string
  setError: (error: string | null) => void
}): { setWidth: (id: string, w: number) => void } {
  const setWidth = (id: string, w: number): void => {
    // On screen at once, then saved, like a resize by hand.
    queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
      old ? { ...old, frames: old.frames.map((f) => (f.id === id ? { ...f, w } : f)) } : old
    )
    void saveFrame(projectId, id, { w }).catch((e: Error) => setError(e.message))
  }
  return { setWidth }
}
