import type { ProjectSettings } from '@shared/models'
import { useProjectSettings } from '@renderer/queries/settings'

/** The project's settings for the editors, and which sections the search shows. */
export function useProjectSettingsView(
  projectId: string,
  shown: string[]
): { settings: ProjectSettings | null; error: string | null; on: (id: string) => boolean } {
  // The editors below start from these values, so they're read fresh each time the view
  // opens rather than from an older copy (no cache kept after it closes).
  const { settings, error } = useProjectSettings(projectId)
  const on = (id: string): boolean => shown.includes(id)
  return { settings, error, on }
}
