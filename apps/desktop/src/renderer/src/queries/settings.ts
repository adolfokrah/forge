import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AppSettings, EnvVar, PermissionLevel, ProjectSettings, Skill } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

export const appSettingsKey = ['app-settings'] as const

/** Until the stored settings arrive, Forge behaves as it always has. */
export const APP_SETTINGS_FALLBACK: AppSettings = {
  defaultPermissions: 'ask',
  autoBackup: false,
  newReposPrivate: true,
  codeFontSize: 13,
  saveVersions: true,
  usageStats: true,
  notifyWhenDone: true,
  signInInForge: true,
  voiceModel: 'parakeet-v3'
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

/** Shows the projects folder in the file manager. */
export function revealProjectsFolder(): ReturnType<
  typeof window.forge.settings.revealProjectsFolder
> {
  return window.forge.settings.revealProjectsFolder()
}

/**
 * One project's settings (secrets, skills, notes, permissions). The editors start from
 * these values, so they're read fresh each time the view opens rather than from an older
 * copy (no cache kept after it closes).
 */
export function useProjectSettings(projectId: string): {
  settings: ProjectSettings | null
  error: string | null
} {
  const q = useQuery({
    queryKey: ['settings', projectId],
    queryFn: () => unwrap(window.forge.settings.get(projectId)),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false
  })
  return { settings: q.data ?? null, error: q.error?.message ?? null }
}

/** Saves the project's secrets to its .env.local (the preview restarts). */
export function setProjectEnv(
  projectId: string,
  vars: EnvVar[]
): ReturnType<typeof window.forge.settings.setEnv> {
  return window.forge.settings.setEnv(projectId, vars)
}

/** Saves one of the project's skills; returns the new list. */
export function saveProjectSkill(
  projectId: string,
  skill: Skill
): ReturnType<typeof window.forge.settings.saveSkill> {
  return window.forge.settings.saveSkill(projectId, skill)
}

/** Deletes one of the project's skills; returns the new list. */
export function deleteProjectSkill(
  projectId: string,
  slug: string
): ReturnType<typeof window.forge.settings.deleteSkill> {
  return window.forge.settings.deleteSkill(projectId, slug)
}

/** Saves the project's notes for the AI. */
export function setProjectNotes(
  projectId: string,
  notes: string
): ReturnType<typeof window.forge.settings.setNotes> {
  return window.forge.settings.setNotes(projectId, notes)
}

/** Saves how much the AI asks before acting in this project. */
export function setProjectPermissions(
  projectId: string,
  level: PermissionLevel
): ReturnType<typeof window.forge.settings.setPermissions> {
  return window.forge.settings.setPermissions(projectId, level)
}

export const permissionsKey = (projectId: string): readonly string[] => ['permissions', projectId]

/** How much the AI asks before acting in this project (the composer's Permissions), and changing it. */
export function useProjectPermissions(projectId: string): {
  level: PermissionLevel | null
  setLevel: (level: PermissionLevel) => void
} {
  const client = useQueryClient()
  const q = useQuery({
    queryKey: permissionsKey(projectId),
    queryFn: async () => (await unwrap(window.forge.settings.get(projectId))).permissions,
    // Settings can change it too: read it again each time the chat box opens.
    staleTime: 0
  })
  const m = useMutation({
    mutationFn: (level: PermissionLevel) => unwrap(setProjectPermissions(projectId, level)),
    onSuccess: (_r, level) => client.setQueryData(permissionsKey(projectId), level)
  })
  return { level: q.data ?? null, setLevel: m.mutate }
}
