import type { ArtifactFrame } from '@shared/models'
import { useArtifacts } from '@renderer/queries/artifacts'
import { useUi } from '@renderer/stores/ui'

/** A Design card's frame (null once it's gone from the board), where frames are served, and opening the board. */
export function useDesignCard(
  projectId: string,
  id: string
): { frame: ArtifactFrame | null; base: string; open: () => void } {
  const data = useArtifacts(projectId)
  const showTab = useUi((s) => s.showTab)
  return {
    frame: data?.frames.find((f) => f.id === id) ?? null,
    base: data?.base ?? '',
    open: () => showTab('artifacts')
  }
}
