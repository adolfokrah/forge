// How many people download Forge. An installer download from the website
// (/download/<target>) counts once per network, installer and day; an update an installed
// copy fetches (/updates/<installer>) counts once per install and version (the updater asks
// for the same file more than once). Each adds one row to Analytics Engine. Rows hold no
// IP address and no user agent: only the kind, the installer, the version, the country and
// the site that linked to it.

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

/** The anonymous install id Forge's updater sends (same as its heartbeat's). */
export const INSTALL_HEADER = 'X-Forge-Install'
const INSTALL_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

async function sha256(text: string): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
  return Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('')
}

export interface DownloadsEnv {
  SITES: KVNamespace
  VISIT_SALT: string
  FORGE_DOWNLOADS?: DownloadsBinding
}

/**
 * Counts a download once: an update once per install (or, from versions that don't send
 * their install id, per network) and version; a website download once per network,
 * installer and day. Only a salted hash is kept, to spot repeats; never the address.
 * Never throws: counting must not stop a download.
 */
export async function countDownload(
  env: DownloadsEnv,
  request: Request,
  row: { kind: DownloadKind; target: string; version: string | null },
  now = new Date()
): Promise<void> {
  try {
    if (!env.FORGE_DOWNLOADS) return
    if (BOT.test(request.headers.get('user-agent') ?? '')) return
    const id = request.headers.get(INSTALL_HEADER) ?? ''
    const who = INSTALL_ID.test(id)
      ? `install:${id}`
      : `net:${request.headers.get('cf-connecting-ip') ?? ''}`
    const day = now.toISOString().slice(0, 10)
    const key =
      row.kind === 'update'
        ? `dl:update:${await sha256(`${env.VISIT_SALT}:${who}:${row.version}:${row.target}`)}`
        : `dl:install:${day}:${await sha256(`${env.VISIT_SALT}:${day}:${who}:${row.target}`)}`
    if (await env.SITES.get(key)) return
    await env.SITES.put(key, '1', {
      expirationTtl: row.kind === 'update' ? 90 * 86_400 : 2 * 86_400
    })
    recordDownload(env.FORGE_DOWNLOADS, request, row)
  } catch {
    // Counting is best effort.
  }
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

/**
 * Analytics Engine SQL for the admin view, over the last `days` days. Rows alike (kind,
 * installer, version, country) within one minute count once, whatever site linked to
 * them: one update could leave two rows a second apart (before per-device counting), and
 * a browser can ask for the installer twice (the second time with no referrer).
 */
export function downloadsQueries(days: number): Record<string, string> {
  const d = Math.min(Math.max(Math.floor(days) || 30, 1), 90)
  const rows = `(SELECT blob1, blob2, blob3, blob4, argMax(blob5, timestamp) AS blob5, toStartOfMinute(timestamp) AS minute FROM ${DOWNLOADS_DATASET} WHERE timestamp > NOW() - INTERVAL '${d}' DAY GROUP BY blob1, blob2, blob3, blob4, minute)`
  const by = (col: string) =>
    `SELECT ${col} AS key, blob1 AS kind, count() AS count FROM ${rows} GROUP BY key, kind ORDER BY count DESC LIMIT 200`
  return {
    daily: `SELECT toStartOfDay(minute) AS key, blob1 AS kind, count() AS count FROM ${rows} GROUP BY key, kind ORDER BY key`,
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
const GITHUB_LAST_KEY = 'github-download-counts:last'

/**
 * Download counts GitHub keeps for each release file: this also counts people who
 * downloaded straight from GitHub, and every auto-update. Cached for ten minutes.
 */
export async function githubCounts(kv: KVNamespace): Promise<GitHubAssetCount[]> {
  const hit = await kv.get<GitHubAssetCount[]>(GITHUB_CACHE_KEY, 'json')
  if (hit) return hit
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`, {
    headers: { 'User-Agent': 'forge-cloud', Accept: 'application/vnd.github+json' }
  }).catch(() => null)
  // GitHub limits anonymous calls per address, and Workers share addresses: when it says
  // no, show the last counts it gave rather than none.
  if (!res?.ok) return (await kv.get<GitHubAssetCount[]>(GITHUB_LAST_KEY, 'json')) ?? []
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
  await kv.put(GITHUB_LAST_KEY, JSON.stringify(out))
  return out
}
