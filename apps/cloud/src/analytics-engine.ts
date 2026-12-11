// Reading Forge's Analytics Engine datasets with SQL (download, usage and visit counts).

import { CF } from './cf'
import { downloadsQueries, githubCounts, type GitHubAssetCount } from './download-stats'
import type { Env } from './env'
import type { SiteRecord } from './sites'
import { visitsQueries, visitTag, visitTagFrom } from './visits'

/** Runs Analytics Engine SQL queries by name; a query that fails comes back as null. */
export async function aeRows<T extends Record<string, unknown>>(
  env: Env,
  queries: Record<string, string>
): Promise<Record<string, T[] | null>> {
  const rows = await Promise.all(
    Object.entries(queries).map(async ([k, sql]) => {
      const res = await fetch(`${CF}/accounts/${env.ACCOUNT_ID}/analytics_engine/sql`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.CF_API_TOKEN}` },
        body: sql
      }).catch(() => null)
      if (!res?.ok) return [k, null] as const
      const body = (await res.json()) as { data?: T[] }
      return [k, body.data ?? []] as const
    })
  )
  return Object.fromEntries(rows)
}

type Row = {
  key: string
  visits: number
  visitors: number
  country?: string
  lat?: number
  lon?: number
}

/** Page views of one site by country, page, referrer and device; null when unavailable. */
export async function readVisits(
  env: Env,
  site: SiteRecord,
  days: number
): Promise<Record<string, Row[]> | null> {
  const queries = visitsQueries(site.name, days, {
    tag: await visitTag(env.VISIT_SALT, site.name),
    since: visitTagFrom(site),
    from: Number.isNaN(Date.parse(site.createdAt)) ? undefined : site.createdAt
  })
  try {
    const entries = await Promise.all(
      Object.entries(queries).map(async ([k, sql]) => {
        const res = await fetch(`${CF}/accounts/${env.ACCOUNT_ID}/analytics_engine/sql`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.CF_API_TOKEN}` },
          body: sql
        })
        if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`)
        const body = (await res.json()) as {
          data?: {
            key: string
            visits: string | number
            visitors?: string | number
            country?: string
            lat?: string | number
            lon?: string | number
          }[]
        }
        return [
          k,
          (body.data ?? []).map((r) => ({
            key: String(r.key),
            visits: Number(r.visits),
            visitors: Number(r.visitors ?? 0),
            ...(r.country !== undefined
              ? { country: String(r.country), lat: Number(r.lat), lon: Number(r.lon) }
              : {})
          }))
        ]
      })
    )
    return Object.fromEntries(entries)
  } catch (e) {
    console.log('visits unavailable:', (e as Error).message)
    return null
  }
}

/** Download counts through Forge's own links and on GitHub. */
export interface DownloadCounts {
  days: number
  forge: Record<string, number | { key: string; kind: string; count: number }[] | null> | null
  github: { total: number; files: GitHubAssetCount[] }
}

/** Download counts for the admin page: Forge's own links and GitHub's per-file counts. */
export async function downloadCounts(env: Env, days: number): Promise<DownloadCounts> {
  const [github, raw] = await Promise.all([
    githubCounts(env.SITES).catch(() => []),
    aeRows<{ key: string; kind: string; count: string | number }>(env, downloadsQueries(days))
  ])
  const by = Object.fromEntries(
    Object.entries(raw).map(([k, rows]) => [
      k,
      rows
        ? rows.map((r) => ({ key: String(r.key), kind: String(r.kind), count: Number(r.count) }))
        : null
    ])
  )
  const total = (kind: string) =>
    (by['daily'] ?? []).filter((r) => r.kind === kind).reduce((n, r) => n + r.count, 0)
  return {
    days,
    // Downloads through Forge's own links: the website's buttons and installed copies updating.
    forge: by['daily'] ? { installs: total('install'), updates: total('update'), ...by } : null,
    // GitHub's own counts per release file, all time (includes downloads straight from GitHub).
    github: { total: github.reduce((n, a) => n + a.downloads, 0), files: github }
  }
}
