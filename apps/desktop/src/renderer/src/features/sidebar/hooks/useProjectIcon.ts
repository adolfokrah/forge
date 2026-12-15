import { useProjectFavicon } from '@renderer/queries/projects'

/** A project's icon: its site's favicon when it has one, else null (a folder is drawn). */
export function useProjectIcon(projectId: string): { favicon: string | null } {
  return { favicon: useProjectFavicon(projectId) }
}
