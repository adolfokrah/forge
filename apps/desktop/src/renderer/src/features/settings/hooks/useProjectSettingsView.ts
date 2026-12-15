import type { ProjectSettings } from '@shared/models'
import { useProjectSettings } from '@renderer/queries/settings'

/** The project's settings for its pages (secrets, skills, notes, permissions). */
export function useProjectSettingsView(projectId: string): {
  settings: ProjectSettings | null
  error: string | null
} {
  // The editors start from these values, so they're read fresh each time a page opens
  // rather than from an older copy (no cache kept after it closes).
  const { settings, error } = useProjectSettings(projectId)
  return { settings, error }
}
