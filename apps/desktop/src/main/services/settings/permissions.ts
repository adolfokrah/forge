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
  for (const listener of listeners) if (listener.projectId === projectId) listener.cb(level)
}

const listeners = new Set<{ projectId: string; cb: (level: PermissionLevel) => void }>()

/** Calls `cb` when the project's level changes (a reply in progress follows it); returns the unsubscribe. */
export function onPermissionChange(
  projectId: string,
  cb: (level: PermissionLevel) => void
): () => void {
  const listener = { projectId, cb }
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
