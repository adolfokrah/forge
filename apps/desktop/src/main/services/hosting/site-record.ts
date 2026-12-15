import type { PublishedSite } from '@shared/models'
import { getDb } from '../../lib/db'
import { getUserEnv, which } from '../agents/shell-env'
import { safeGit } from '../history/safe-git'
import { touchesSite } from './site-changes'

/* ---------- what this project is published as (kept on this Mac) ---------- */

const key = (projectId: string): string => `site:${projectId}`

/** The site this project was last published as, or null. */
export function publishedSite(projectId: string): PublishedSite | null {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(key(projectId)) as
    { value: string } | undefined
  try {
    return row ? (JSON.parse(row.value) as PublishedSite) : null
  } catch {
    return null
  }
}

/** Saves (or, with null, forgets) what the project is published as. */
export function remember(projectId: string, site: PublishedSite | null): void {
  const db = getDb()
  if (!site) db.prepare('DELETE FROM kv WHERE key = ?').run(key(projectId))
  else
    db.prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    ).run(key(projectId), JSON.stringify(site))
}

/* ---------- which saved version is live ---------- */

/** The project's latest saved version: the newest commit that touched its folder. */
export async function currentVersion(dir: string): Promise<string | null> {
  const env = await getUserEnv()
  const bin = await which('git', env)
  if (!bin) return null
  const res = await safeGit(bin, dir, ['log', '-1', '--format=%H', '--', '.'], { env })
  return (res.code === 0 && res.stdout.trim()) || null
}

/** True when the project has a newer saved version than the live one that changes the site's files. */
export async function hasUnpublishedChanges(projectId: string, dir: string): Promise<boolean> {
  const site = publishedSite(projectId)
  if (!site) return false
  if (!site.commit) return true
  const now = await currentVersion(dir)
  if (now === site.commit) return false
  // Newer versions: only the site's own files count (not the board, chats or notes).
  const env = await getUserEnv()
  const bin = await which('git', env)
  if (!bin || !now) return true
  const res = await safeGit(
    bin,
    dir,
    ['diff', '--name-only', '--relative', site.commit, now, '--', '.'],
    { env }
  )
  return res.code !== 0 || touchesSite(res.stdout.split('\n'))
}
