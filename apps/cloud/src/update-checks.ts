// How many installed copies of Forge are in use, including versions from before the
// anonymous heartbeat (0.1.5). Every installed Forge regularly fetches its update feed
// (latest*.yml); each fetch adds one row to Analytics Engine with the platform, the
// country and a hash of the network address with the day and a secret. The address is
// never stored, and the hash changes every day, so a network can't be followed over time.
// Distinct hashes per day count networks, not installs: several installs behind one
// network count once.

export const UPDATE_CHECKS_DATASET = 'forge_update_checks'

interface UpdateChecksBinding {
  writeDataPoint(point: { indexes?: string[]; blobs?: string[]; doubles?: number[] }): void
}

const FEEDS: Record<string, string> = {
  'latest-mac.yml': 'mac',
  'latest.yml': 'windows',
  'latest-linux.yml': 'linux',
  'latest-linux-arm64.yml': 'linux-arm64'
}

/** The platform an update feed is for, or null for any other file. */
export function updateCheckPlatform(file: string): string | null {
  return Object.hasOwn(FEEDS, file) ? FEEDS[file] : null
}

async function sha256(text: string): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
  return Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Counts one update check. Never throws: counting must not stop an update. */
export async function recordUpdateCheck(
  binding: UpdateChecksBinding | undefined,
  secret: string,
  request: Request,
  platform: string,
  now = new Date()
): Promise<void> {
  try {
    if (!binding || !secret) return
    const ip = request.headers.get('cf-connecting-ip') ?? ''
    const day = now.toISOString().slice(0, 10)
    const network = (await sha256(`update-checks:${secret}:${day}:${ip}`)).slice(0, 24)
    const cf = (request as Request & { cf?: { country?: string } }).cf
    binding.writeDataPoint({
      indexes: [network],
      blobs: [platform, cf?.country ?? 'XX'],
      doubles: [1]
    })
  } catch {
    // Counting is best effort.
  }
}

/**
 * Analytics Engine SQL for the admin view: distinct networks per day (the hash changes
 * daily, so counting across days would count the same network again) and per platform.
 */
export function updateChecksQueries(days: number): Record<string, string> {
  const d = Math.min(Math.max(Math.floor(days) || 30, 30), 90)
  const where = `WHERE timestamp > NOW() - INTERVAL '${d}' DAY`
  return {
    daily: `SELECT toStartOfDay(timestamp) AS key, count(DISTINCT index1) AS count FROM ${UPDATE_CHECKS_DATASET} ${where} GROUP BY key ORDER BY key`,
    byPlatform: `SELECT blob1 AS key, count(DISTINCT index1) AS count FROM ${UPDATE_CHECKS_DATASET} WHERE timestamp > NOW() - INTERVAL '1' DAY GROUP BY key ORDER BY count DESC LIMIT 10`
  }
}

export interface UpdateCheckStats {
  /** Distinct networks that checked for updates in the last day. */
  today: number
  /** Average distinct networks per day over the last 7 and 30 days. */
  last7: number
  last30: number
  /** Average distinct networks per day over the selected range. */
  rangeAvg: number
  /** Networks per platform in the last day. */
  byPlatform: { key: string; count: number }[]
  daily: { key: string; count: number }[]
}

/** Turns the query rows into the admin numbers; `days` limits the daily series shown. */
export function updateCheckStats(
  daily: { key: string; count: number }[],
  byPlatform: { key: string; count: number }[],
  days: number,
  now = new Date()
): UpdateCheckStats {
  const dayMs = 86_400_000
  const within = (n: number) =>
    daily.filter((r) => now.getTime() - Date.parse(r.key.replace(' ', 'T') + 'Z') < n * dayMs)
  const avg = (n: number): number => {
    const rows = within(n)
    return rows.length ? Math.round(rows.reduce((t, r) => t + r.count, 0) / n) : 0
  }
  const last = daily[daily.length - 1]
  const today =
    last && now.getTime() - Date.parse(last.key.replace(' ', 'T') + 'Z') < dayMs ? last.count : 0
  return {
    today,
    last7: avg(7),
    last30: avg(30),
    rangeAvg: avg(days),
    byPlatform,
    daily: within(days)
  }
}
