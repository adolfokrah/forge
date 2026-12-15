import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult
} from '@tanstack/react-query'
import type { Version, VersionFile } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

/** A project's saved versions, newest first. Refreshed when one is saved or restored. */
export function useVersions(projectId: string): Version[] | null {
  return (
    useQuery({
      queryKey: ['history', projectId, 'versions'],
      queryFn: () => unwrap(window.forge.history.list(projectId))
    }).data ?? null
  )
}

/**
 * How many versions were saved since the person last looked at History. Nothing is new
 * until there is something to compare with (the first time, everything counts as seen).
 */
export function newVersionCount(versions: Version[] | null, seen: number | undefined): number {
  if (!versions?.length || seen === undefined || seenIsStale(versions, seen)) return 0
  const newest = Math.max(...versions.map((v) => v.number))
  return Math.max(0, newest - seen)
}

/**
 * A "last seen" number from before the listed versions begin. History lists the newest
 * 500; older Forge numbered a bigger project's newest version 500, so a project with
 * 1,891 versions remembered 500 and would otherwise show 1,391 new ones.
 */
export function seenIsStale(versions: Version[] | null, seen: number | undefined): boolean {
  if (!versions?.length || seen === undefined) return false
  const oldest = Math.min(...versions.map((v) => v.number))
  return seen < oldest - 1
}

/** The newest version number, or 0 for a project with no versions yet. */
export const newestVersion = (versions: Version[] | null): number =>
  versions?.length ? Math.max(...versions.map((v) => v.number)) : 0

/** One file's diff in a version (or why it couldn't be read); loaded once `enabled`. */
export function useVersionDiff(
  projectId: string,
  hash: string,
  path: string,
  enabled: boolean
): string | null {
  // Loaded the first time it's opened; a version's diff never changes.
  return (
    useQuery({
      queryKey: ['history', projectId, 'diff', hash, path],
      queryFn: async (): Promise<string> => {
        const res = await window.forge.history.diff(projectId, hash, path)
        return res.success ? res.data : res.error.message
      },
      enabled,
      staleTime: Infinity
    }).data ?? null
  )
}

/** The files a version changed, or null while loading (or with no version). */
export function useVersionFiles(projectId: string, selected: string | null): VersionFile[] | null {
  return (
    useQuery({
      queryKey: ['history', projectId, 'files', selected],
      queryFn: async (): Promise<VersionFile[]> => {
        const res = await window.forge.history.files(projectId, selected!)
        return res.success ? res.data : []
      },
      enabled: !!selected,
      staleTime: Infinity
    }).data ?? null
  )
}

/** Saves what's changed as a new version (when automatic saving is off). */
export function useSaveVersionMutation(projectId: string): UseMutationResult<boolean, Error, void> {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => unwrap(window.forge.history.save(projectId, 'Saved changes')),
    onSuccess: () => client.invalidateQueries({ queryKey: ['history', projectId] })
  })
}

/** Runs an old version on its own preview server. */
export function startVersionPreview(
  projectId: string,
  hash: string
): ReturnType<Window['forge']['history']['previewStart']> {
  return window.forge.history.previewStart(projectId, hash)
}

/** Stops an old version's preview server and removes its copy. */
export function stopVersionPreview(projectId: string, hash: string): void {
  void window.forge.history.previewStop(projectId, hash)
}

/** Puts the project back to an old version (saved as a new one). */
export function restoreVersion(
  projectId: string,
  hash: string
): ReturnType<Window['forge']['history']['restore']> {
  return window.forge.history.restore(projectId, hash)
}
