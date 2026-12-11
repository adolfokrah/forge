import { getDb } from '../../lib/db'
import { manifests } from './manifests'

/* ---------- per project: which connectors are added ---------- */

const projectKey = (projectId: string): string => `connectors:${projectId}`

/** The connectors added to the project. */
export function addedIds(projectId: string): string[] {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(projectKey(projectId)) as
    { value: string } | undefined
  try {
    const ids = row ? (JSON.parse(row.value) as unknown) : []
    return Array.isArray(ids) ? ids.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function setAdded(projectId: string, ids: string[]): void {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(projectKey(projectId), JSON.stringify([...new Set(ids)]))
}

/** Adds a connector and anything it needs (connectors can require others). */
export async function addConnector(projectId: string, id: string): Promise<void> {
  const all = await manifests()
  const want = new Set(addedIds(projectId))
  const visit = (cid: string): void => {
    const m = all.find((c) => c.id === cid)
    if (!m) throw new Error('Unknown connector.')
    if (want.has(cid) && cid !== id) return
    want.add(cid)
    m.requires.forEach(visit)
  }
  visit(id)
  setAdded(projectId, [...want])
}

/** Removes a connector and the ones that depend on it. Keys in .env.local are kept. */
export async function removeConnector(projectId: string, id: string): Promise<void> {
  const all = await manifests()
  const drop = new Set([id])
  let grew = true
  while (grew) {
    grew = false
    for (const m of all)
      if (!drop.has(m.id) && m.requires.some((r) => drop.has(r))) {
        drop.add(m.id)
        grew = true
      }
  }
  setAdded(
    projectId,
    addedIds(projectId).filter((x) => !drop.has(x))
  )
}
