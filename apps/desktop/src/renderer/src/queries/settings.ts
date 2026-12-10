import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AppSettings } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

export const appSettingsKey = ['app-settings'] as const

/** Until the stored settings arrive, Forge behaves as it always has. */
export const APP_SETTINGS_FALLBACK: AppSettings = {
  defaultPermissions: 'ask',
  autoBackup: false,
  newReposPrivate: true,
  codeFontSize: 13,
  saveVersions: true,
  autoStartPreview: true,
  usageStats: true
}

/** Forge-wide settings (the Settings screen). They only change from that screen. */
export function useAppSettings(): AppSettings {
  const q = useQuery({
    queryKey: appSettingsKey,
    queryFn: () => unwrap(window.forge.settings.app()),
    staleTime: Infinity
  })
  return q.data ?? APP_SETTINGS_FALLBACK
}

/** Changes one or more settings; the screen updates right away and rolls back on failure. */
export function useSetAppSettings(): (patch: Partial<AppSettings>) => void {
  const client = useQueryClient()
  const m = useMutation({
    mutationFn: (patch: Partial<AppSettings>) => unwrap(window.forge.settings.setApp(patch)),
    onMutate: async (patch) => {
      await client.cancelQueries({ queryKey: appSettingsKey })
      const before = client.getQueryData<AppSettings>(appSettingsKey)
      client.setQueryData<AppSettings>(appSettingsKey, {
        ...(before ?? APP_SETTINGS_FALLBACK),
        ...patch
      })
      return { before }
    },
    onError: (_e, _patch, ctx) => client.setQueryData(appSettingsKey, ctx?.before),
    onSuccess: (saved) => client.setQueryData(appSettingsKey, saved)
  })
  return m.mutate
}

/** The folder new projects are saved in. */
export function useProjectsFolder(): string | null {
  const q = useQuery({
    queryKey: ['app-settings', 'projects-folder'],
    queryFn: () => unwrap(window.forge.settings.projectsFolder()),
    staleTime: Infinity
  })
  return q.data ?? null
}
