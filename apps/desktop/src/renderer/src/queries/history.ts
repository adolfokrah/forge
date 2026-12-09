import { useQuery } from '@tanstack/react-query'
import type { Version } from '@shared/models'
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
  if (!versions?.length || seen === undefined) return 0
  const newest = Math.max(...versions.map((v) => v.number))
  return Math.max(0, newest - seen)
}

/** The newest version number, or 0 for a project with no versions yet. */
export const newestVersion = (versions: Version[] | null): number =>
  versions?.length ? Math.max(...versions.map((v) => v.number)) : 0
