import type { AppSettings } from '@shared/models'
import { useAppSettings, useSetAppSettings } from '@renderer/queries/settings'

/** Forge-wide settings, and saving a change to them. */
export function useAppSettingsForm(): {
  settings: AppSettings
  save: (patch: Partial<AppSettings>) => void
} {
  const settings = useAppSettings()
  const save = useSetAppSettings()
  return { settings, save }
}
