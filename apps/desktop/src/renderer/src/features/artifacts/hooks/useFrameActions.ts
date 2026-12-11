import type { ArtifactFrame, ArtifactSize, Artifacts } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'
import { artifactsApi } from '@renderer/queries/artifacts'
import type { Undo } from '../types'

/** Frame actions: add one, duplicate, and delete (Undo brings them back for a few seconds). */
export function useFrameActions({
  projectId,
  page,
  setSel,
  setSelIds,
  setError,
  setUndo,
  undoTimerRef,
  setTarget,
  setDraft
}: {
  projectId: string
  page: string
  setSel: (id: string | null) => void
  setSelIds: React.Dispatch<React.SetStateAction<string[]>>
  setError: (error: string | null) => void
  setUndo: (u: Undo | null) => void
  undoTimerRef: React.RefObject<ReturnType<typeof setTimeout> | undefined>
  setTarget: (projectId: string, target: 'artifacts') => void
  setDraft: (text: string) => void
}): {
  duplicate: (f: ArtifactFrame) => Promise<void>
  removeFrames: (list: ArtifactFrame[], label: string) => Promise<void>
  remove: (f: ArtifactFrame) => Promise<void>
  addFrame: (size: ArtifactSize, at?: { x: number; y: number }) => Promise<void>
} {
  /* ---------- frame actions ---------- */
  const duplicate = async (f: ArtifactFrame): Promise<void> => {
    const id = await unwrap(artifactsApi().duplicate(projectId, f.id)).catch((e: Error) => {
      setError(e.message)
      return null
    })
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    if (id) setSel(id)
  }
  const removeFrames = async (list: ArtifactFrame[], label: string): Promise<void> => {
    if (!list.length) return
    // Gone from the board right away.
    queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
      old ? { ...old, frames: old.frames.filter((f) => !list.includes(f)) } : old
    )
    setSelIds((s) => s.filter((id) => !list.some((f) => f.id === id)))
    clearTimeout(undoTimerRef.current)
    setUndo({ ids: list.map((f) => f.id), label })
    undoTimerRef.current = setTimeout(() => setUndo(null), 6000)
    for (const f of list) {
      const res = await artifactsApi().remove(projectId, f.id)
      if (!res.success) setError(res.error.message)
    }
    void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
  }
  const remove = (f: ArtifactFrame): Promise<void> => removeFrames([f], `Deleted “${f.name}”`)
  const addFrame = async (size: ArtifactSize, at?: { x: number; y: number }): Promise<void> => {
    const id = await unwrap(artifactsApi().create(projectId, size, at, page)).catch((e: Error) => {
      setError(e.message)
      return null
    })
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    if (!id) return
    setSel(id)
    setTarget(projectId, 'artifacts')
    setDraft(
      `In the new ${size === 'phone' ? 'phone page' : size === 'tablet' ? 'tablet page' : size === 'section' ? 'section' : 'page'} frame (${id}), sketch `
    )
  }
  return { duplicate, removeFrames, remove, addFrame }
}
