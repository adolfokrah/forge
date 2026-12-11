// Shapes the raw download and usage counts into what the app's Admin page shows. Pure.

import { newInstallsByDay, percentYes, type Row as CountRow } from './usage-stats'
import { updateCheckStats, type UpdateCheckStats } from './update-checks'

type RawCount = { key: string; count: string | number }

/** The admin pages' range in days: 30 unless asked, between 1 and 90. */
export const adminDays = (q: string | undefined): number =>
  Math.min(Math.max(Number(q) || 30, 1), 90)

const counted = (rows: RawCount[] | null | undefined): CountRow[] =>
  (rows ?? []).map((r) => ({ key: String(r.key), count: Number(r.count) }))

/** Installed copies: how many are active, and what they run. */
export interface UsageSummary {
  active: {
    range: number | null
    today: number | null
    week: number | null
    month: number | null
  }
  daily: CountRow[] | null
  newInstalls: CountRow[] | null
  versions: CountRow[] | null
  os: CountRow[] | null
  agents: CountRow[] | null
  countries: CountRow[] | null
  aiReadyPercent: number | null
  publishedPercent: number | null
}

/** Turns the heartbeat queries' rows into the admin numbers; null when they couldn't run. */
export function usageSummary(
  raw: Record<string, RawCount[] | null>,
  days: number
): UsageSummary | null {
  const rows = (k: string): CountRow[] | null =>
    raw[k] ? raw[k]!.map((r) => ({ key: String(r.key), count: Number(r.count) })) : null
  const one = (k: string): number | null => (rows(k) ? (rows(k)![0]?.count ?? 0) : null)
  // First-seen times stay as Analytics Engine's timestamp text.
  const firstSeen = raw['firstSeen']
  return raw['daily']
    ? {
        active: {
          range: one('range'),
          today: one('today'),
          week: one('week'),
          month: one('month')
        },
        daily: rows('daily'),
        newInstalls: firstSeen ? newInstallsByDay(firstSeen, days) : null,
        versions: rows('versions'),
        os: rows('os'),
        agents: rows('agents'),
        countries: rows('countries'),
        aiReadyPercent: percentYes(rows('aiReady') ?? []),
        publishedPercent: percentYes(rows('published') ?? [])
      }
    : null
}

/** Turns the update-check queries' rows into the admin numbers; null when they couldn't run. */
export function updateChecksSummary(
  checks: Record<string, RawCount[] | null>,
  days: number
): UpdateCheckStats | null {
  return checks['daily']
    ? updateCheckStats(counted(checks['daily']), counted(checks['byPlatform']), days)
    : null
}
