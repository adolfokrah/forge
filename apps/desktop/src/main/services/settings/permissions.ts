import type { PermissionLevel } from '@shared/models'
import { getDb } from '../../lib/db'

// How much the AI asks before acting, per project. Stored in Forge's database,
// never in the project, so it can't travel to GitHub or another Mac.

const key = (projectId: string): string => `permissions:${projectId}`

export function getPermissionLevel(projectId: string): PermissionLevel {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(key(projectId)) as
    { value: string } | undefined
  return row?.value === 'auto' || row?.value === 'skip' ? row.value : 'ask'
}

export function setPermissionLevel(projectId: string, level: PermissionLevel): void {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(key(projectId), level)
}
