// How many people download Forge. Each installer download from the website
// (/download/<target>) and each update an installed copy fetches (/updates/<installer>)
// adds one row to Analytics Engine. Rows hold no IP address and no user agent: only the
// kind, the installer, the version, the country and the site that linked to it.

import { REPO } from './downloads'

export const DOWNLOADS_DATASET = 'forge_downloads'

export type DownloadKind = 'install' | 'update'

interface DownloadsBinding {
  writeDataPoint(point: { indexes?: string[]; blobs?: string[]; doubles?: number[] }): void
}

const BOT = /bot|crawl|spider|slurp|preview|monitor|curl|wget|python|headless/i

/**
 * The installer an update fetch is for, or null for the small files around it
 * (latest*.yml, .blockmap): only real installers count.
 */
export function updatePayload(file: string): { target: string; version: string } | null {
  if (/\.(yml|yaml|blockmap)$/i.test(file)) return null
  const m = file.match(/^(?:Forge-Setup-|Forge-|forge_)(\d+\.\d+\.\d+)[-_.]?(.*)$/)
  if (!m || !/\.(dmg|zip|exe|AppImage|deb)$/i.test(file)) return null
  return { version: m[1], target: m[2] || file }
}

/** Adds one download to the counts. Never throws: counting must not stop a download. */
export function recordDownload(
  binding: DownloadsBinding | undefined,
  request: Request,
  row: { kind: DownloadKind; target: string; version: string | null }
): void {
  try {
    if (!binding) return
    if (BOT.test(request.headers.get('user-agent') ?? '')) return
    let from = ''
    try {
      from = new URL(request.headers.get('referer') ?? '').host
    } catch {
      // No referrer, or not a URL.
    }
    const cf = (request as Request & { cf?: { country?: string } }).cf
    binding.writeDataPoint({
      indexes: [row.target.slice(0, 96)],
      blobs: [
        row.kind,
        row.target.slice(0, 100),
        row.version ?? '',
        cf?.country ?? 'XX',
        from.slice(0, 200)
      ],
      doubles: [1]
    })
  } catch {
    // Counting is best effort.
  }
}

/** Analytics Engine SQL for the admin view, over the last `days` days. */
export function downloadsQueries(days: number): Record<string, string> {
  const d = Math.min(Math.max(Math.floor(days) || 30, 1), 90)
  const where = `WHERE timestamp > NOW() - INTERVAL '${d}' DAY`
  const by = (col: string) =>
    `SELECT ${col} AS key, blob1 AS kind, SUM(_sample_interval) AS count FROM ${DOWNLOADS_DATASET} ${where} GROUP BY key, kind ORDER BY count DESC LIMIT 200`
  return {
    daily: `SELECT toStartOfDay(timestamp) AS key, blob1 AS kind, SUM(_sample_interval) AS count FROM ${DOWNLOADS_DATASET} ${where} GROUP BY key, kind ORDER BY key`,
    targets: by('blob2'),
    versions: by('blob3'),
    countries: by('blob4'),
    referrers: by('blob5')
  }
}

export interface GitHubAssetCount {
  release: string
  name: string
  downloads: number
}

const GITHUB_CACHE_KEY = 'github-download-counts'

/**
 * Download counts GitHub keeps for each release file: this also counts people who
 * downloaded straight from GitHub, and every auto-update. Cached for ten minutes.
 */
export async function githubCounts(kv: KVNamespace): Promise<GitHubAssetCount[]> {
  const hit = await kv.get<GitHubAssetCount[]>(GITHUB_CACHE_KEY, 'json')
  if (hit) return hit
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`, {
    headers: { 'User-Agent': 'forge-cloud', Accept: 'application/vnd.github+json' }
  })
  if (!res.ok) return []
  const releases = (await res.json()) as {
    tag_name: string
    draft: boolean
    assets: { name: string; download_count: number }[]
  }[]
  const out = releases
    .filter((r) => !r.draft)
    .flatMap((r) =>
      r.assets
        .filter((a) => !/\.(yml|yaml|blockmap)$/i.test(a.name))
        .map((a) => ({ release: r.tag_name, name: a.name, downloads: a.download_count }))
    )
  await kv.put(GITHUB_CACHE_KEY, JSON.stringify(out), { expirationTtl: 600 })
  return out
}
