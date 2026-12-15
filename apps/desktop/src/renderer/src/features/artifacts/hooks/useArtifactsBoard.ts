import { useBoardCore, type BoardCore } from './useBoardCore'
import { useBoardEditing, type BoardEditing } from './useBoardEditing'
import { useBoardParts, type BoardParts } from './useBoardParts'

/** Everything the board shows and does, in three parts its pieces read from. */
export interface ArtifactsBoard {
  core: BoardCore
  edit: BoardEditing
  parts: BoardParts
}

/** The Artifacts board's state and actions: its own state, its edits, and what's in and beside its frames. */
export function useArtifactsBoard(projectId: string, active: boolean): ArtifactsBoard {
  const core = useBoardCore(projectId, active)
  const edit = useBoardEditing(core)
  const parts = useBoardParts(core, edit)
  return { core, edit, parts }
}
