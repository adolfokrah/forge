import { useQuery } from '@tanstack/react-query'
import type { Artifacts } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

/** The project's Artifacts board. Refreshed when the AI writes a frame (artifacts:changed). */
export function useArtifacts(projectId: string, enabled = true): Artifacts | null {
  return (
    useQuery({
      queryKey: ['artifacts', projectId],
      queryFn: () => unwrap(window.forge.artifacts.list(projectId)),
      enabled
    }).data ?? null
  )
}
