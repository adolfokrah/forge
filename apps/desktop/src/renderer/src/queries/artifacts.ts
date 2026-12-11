import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { Artifacts } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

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

/** The main process's Artifacts calls: the board's hooks reach window.forge only through this. */
export function artifactsApi(): typeof window.forge.artifacts {
  return window.forge.artifacts
}

/** A change to the board's pages (add, rename, reorder, remove…), as the main process takes it. */
export type PageChange = Parameters<typeof window.forge.artifacts.pages>[1]

/** Saves a change to one frame (throws when it fails), then refreshes the board. */
export const saveFrame = async (
  projectId: string,
  id: string,
  patch: Parameters<typeof window.forge.artifacts.update>[2]
): Promise<void> => {
  await unwrap(window.forge.artifacts.update(projectId, id, patch))
  void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
}

/** Images and videos frames can use: the site's own and those saved for frames. */
export function useArtifactAssets(
  projectId: string,
  active: boolean
): UseQueryResult<{ path: string; url: string; frames: boolean }[]> {
  return useQuery({
    queryKey: ['artifact-assets', projectId],
    queryFn: () => unwrap(window.forge.artifacts.assets(projectId)),
    enabled: active,
    staleTime: 10_000
  })
}

/** The selected frame's saved versions, and the one it shows now. */
export function useArtifactVersions(
  projectId: string,
  sel: string | null,
  version: number | undefined,
  active: boolean
): UseQueryResult<{ versions: { at: number }[]; current: number | null }> {
  return useQuery({
    queryKey: ['artifact-versions', projectId, sel, version],
    queryFn: () => unwrap(window.forge.artifacts.versions(projectId, sel!)),
    enabled: !!sel && active
  })
}

/** The variables in the board's style.css, for the Site style editor. */
export function useArtifactStyleVars(
  projectId: string,
  version: number
): UseQueryResult<
  { name: string; value: string; note: string; kind: 'colour' | 'font' | 'size' }[]
> {
  return useQuery({
    queryKey: ['artifact-style', projectId, version],
    queryFn: () => unwrap(window.forge.artifacts.styleVars(projectId)),
    // Keep the rows (and an open colour picker) while the new values load.
    placeholderData: keepPreviousData
  })
}
