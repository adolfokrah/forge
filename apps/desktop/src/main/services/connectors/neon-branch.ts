import type { AuthStatus, StorageStatus } from '@shared/models'
import { getDb } from '../../lib/db'
import { readEnv } from '../settings/project-settings'
import { neonApi, type Fetch, type NeonApi, type NeonBranch } from './neon-api'
import { accountToken } from './account-tokens'
import { addedIds } from './project-connectors'
import { neonHost } from './storage-logic'

/* ---------- which Neon branch a project uses ---------- */

// The first branch Forge sets up for a project is pinned to it. .env.local can be edited by
// the AI, so a DATABASE_URL that later names a different Neon project or branch is never
// followed on its own: the account-wide key would otherwise create buckets, keys and sign-in
// on whatever project that address belongs to. The Neon tab asks the person first.

const branchKey = (projectId: string): string => `neon-branch:${projectId}`

type Pinned = NeonBranch & { host: string }

/** The Neon branch pinned to the project, if any. */
export function pinned(projectId: string): Pinned | null {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(branchKey(projectId)) as
    { value: string } | undefined
  try {
    const v = row ? (JSON.parse(row.value) as Pinned) : null
    return v && typeof v.project === 'string' && typeof v.branch === 'string' ? v : null
  } catch {
    return null
  }
}

function remember(projectId: string, host: string, b: NeonBranch): void {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(branchKey(projectId), JSON.stringify({ host, project: b.project, branch: b.branch }))
}

/** The Neon API, branch and .env.local behind a project. */
export interface Context {
  api: NeonApi
  branch: NeonBranch
  env: { key: string; value: string }[]
}

/** A project's Neon context, or why there isn't one. */
export type Found = { ok: true; ctx: Context } | { ok: false; status: StorageStatus & AuthStatus }

/**
 * The Neon API and branch behind a project, or why there isn't one. Shared with auth.ts.
 * With `rebind`, a DATABASE_URL that moved to another Neon project or branch becomes the
 * project's branch (only ever from the person's own click in the Neon tab).
 */
export async function context(
  projectId: string,
  dir: string,
  fetchImpl?: Fetch,
  opts: { rebind?: boolean } = {}
): Promise<Found> {
  if (!addedIds(projectId).includes('neon')) return { ok: false, status: { state: 'off' } }
  const token = accountToken('neon')
  if (!token) return { ok: false, status: { state: 'no-account' } }
  const env = await readEnv(dir)
  const host = neonHost(env.find((v) => v.key === 'DATABASE_URL')?.value)
  if (!host) return { ok: false, status: { state: 'no-database' } }
  const api = neonApi(token, fetchImpl)
  const pin = pinned(projectId)
  if (pin && pin.host === host) return { ok: true, ctx: { api, branch: pin, env } }
  const found = await api.findBranch(host)
  if (!found) throw new Error("Forge couldn't find this site's database in your Neon account.")
  const same = pin && pin.project === found.project && pin.branch === found.branch
  if (pin && !same && !opts.rebind) return { ok: false, status: { state: 'moved' } }
  remember(projectId, host, found)
  return { ok: true, ctx: { api, branch: found, env } }
}
