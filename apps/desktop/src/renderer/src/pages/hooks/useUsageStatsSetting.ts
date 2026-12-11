import { useAppSettings, useSetAppSettings } from '@renderer/queries/settings'

/** Whether anonymous usage stats are on, and turning them on or off. */
export function useUsageStatsSetting(): {
  usageStats: boolean
  setUsageStats: (on: boolean) => void
} {
  const settings = useAppSettings()
  const saveSettings = useSetAppSettings()
  return {
    usageStats: settings.usageStats,
    setUsageStats: (on) => saveSettings({ usageStats: on })
  }
}
