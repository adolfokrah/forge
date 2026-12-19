import { z } from 'zod'
import type { AppSettings } from '@shared/models'
import { getDb } from '../../lib/db'
import { setPermissionLevel } from './permissions'

// Forge-wide settings (the Settings screen), stored in Forge's database next to the
// per-project ones. Some are defaults that a new project copies when it's created.

const KEY = 'app-settings'

export const APP_SETTINGS_DEFAULTS: AppSettings = {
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

export const AppSettingsPatch = z
  .object({
    defaultPermissions: z.enum(['ask', 'auto', 'skip']),
    autoBackup: z.boolean(),
    newReposPrivate: z.boolean(),
    codeFontSize: z.number().int().min(10).max(24),
    saveVersions: z.boolean(),
    usageStats: z.boolean(),
    notifyWhenDone: z.boolean(),
    signInInForge: z.boolean(),
    voiceModel: z.enum(['parakeet-v3', 'parakeet-en', 'whisper-small'])
  })
  .partial()
  .strict()

/** Stored settings over the defaults; anything unreadable or out of range falls back. */
export function parseAppSettings(raw: string | undefined): AppSettings {
  let stored: unknown
  try {
    stored = raw ? JSON.parse(raw) : {}
  } catch {
    stored = {}
  }
  const out = { ...APP_SETTINGS_DEFAULTS }
  if (stored && typeof stored === 'object') {
    for (const [k, v] of Object.entries(stored)) {
      const one = AppSettingsPatch.safeParse({ [k]: v })
      if (one.success) Object.assign(out, one.data)
    }
  }
  return out
}

export function getAppSettings(): AppSettings {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(KEY) as
    { value: string } | undefined
  return parseAppSettings(row?.value)
}

export function setAppSettings(patch: z.infer<typeof AppSettingsPatch>): AppSettings {
  const next = { ...getAppSettings(), ...patch }
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(KEY, JSON.stringify(next))
  return next
}

/** Where a project's "Upload automatically" switch is kept (see github/projects.ts). */
export const autoBackupKey = (projectId: string): string => `github:auto:${projectId}`

/** A new project starts with the Settings screen's defaults; its own settings can change them. */
export function applyProjectDefaults(projectId: string): void {
  const s = getAppSettings()
  setPermissionLevel(projectId, s.defaultPermissions)
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(autoBackupKey(projectId), s.autoBackup ? '1' : '0')
}
