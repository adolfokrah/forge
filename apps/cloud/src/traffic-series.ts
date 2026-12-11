// Shapes a site's daily traffic rows into one entry per day. Pure.

import type { Daily } from './site-traffic'

/** A site's requests, errors and server time for each day of the range. */
export function dailySeries(
  rows: Daily[],
  since: Date,
  days: number
): { date: string; requests: number; errors: number; cpuMs: number }[] {
  // One entry per day, including quiet days.
  const byDate = new Map<string, { requests: number; errors: number; cpuMs: number }>()
  for (const r of rows) {
    const d = byDate.get(r.dimensions.date) ?? { requests: 0, errors: 0, cpuMs: 0 }
    d.requests += r.sum.requests
    d.errors += r.sum.errors
    d.cpuMs = Math.max(d.cpuMs, (r.quantiles.cpuTimeP50 ?? 0) / 1000)
    byDate.set(r.dimensions.date, d)
  }
  const series = Array.from({ length: days }, (_, i) => {
    const date = new Date(since.getTime() + (i + 1) * 86_400_000).toISOString().slice(0, 10)
    return { date, ...(byDate.get(date) ?? { requests: 0, errors: 0, cpuMs: 0 }) }
  })
  return series
}
