import type { UploadMode } from '@shared/models'
import { getDb } from '../../lib/db'
import { autoBackupKey } from '../settings/app-settings'

// Per-project GitHub upload choices, kept on this Mac.

const autoKey = autoBackupKey

/** Whether the project uploads to GitHub automatically after each saved version. */
export function getAutoBackup(projectId: string): boolean {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(autoKey(projectId)) as
    { value: string } | undefined
  return row?.value === '1'
}

/** Turns the project's automatic upload on or off. */
export function setAutoBackup(projectId: string, on: boolean): void {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(autoKey(projectId), on ? '1' : '0')
}

const modeKey = (projectId: string): string => `github:mode:${projectId}`

/** How uploads reach GitHub: straight to the main branch, or as a review (pull request). */
export function getMode(projectId: string): UploadMode {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(modeKey(projectId)) as
    { value: string } | undefined
  return row?.value === 'review' ? 'review' : 'direct'
}

/** Remembers how the project's uploads reach GitHub. */
export function setMode(projectId: string, mode: UploadMode): void {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(modeKey(projectId), mode)
}
