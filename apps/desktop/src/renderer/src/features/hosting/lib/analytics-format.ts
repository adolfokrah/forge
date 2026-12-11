import type { VisitRow } from '@shared/models'

/** The time ranges the dashboard offers. */
export const RANGES = [
  { days: 7, label: '7d' },
  { days: 30, label: '30d' }
]

/** A chart label for a UTC date, like "Jan 15". */
export const dayLabel = (d: string): string =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  })

/** Device kinds in plain words. */
export const DEVICE: Record<string, string> = {
  desktop: 'Computer',
  mobile: 'Phone',
  tablet: 'Tablet'
}

/** Lists rank by unique visitors (older data without visitor ids falls back to page views). */
export const byVisitors = (rows: VisitRow[] = []): { key: string; visits: number }[] =>
  rows.map((r) => ({ key: r.key, visits: r.visitors ?? r.visits }))
