import type { VersionFile } from '@shared/models'
import { useVersionFiles as useVersionFilesQuery } from '@renderer/queries/history'

/** The files the selected version changed, or null while loading. */
export function useVersionFiles(projectId: string, selected: string | null): VersionFile[] | null {
  return useVersionFilesQuery(projectId, selected)
}
