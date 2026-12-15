import type { VisitRow } from '@shared/models'

/** The time ranges the dashboard offers. */
export const RANGES = [
  { days: 7, label: '7d' },
  { days: 30, label: '30d' }
]

/** Rows a top list shows (frames split-analytics: four each). */
export const LIST_ROWS = 4

/** A chart label for a UTC date, like "Jan 15". */
export const dayLabel = (d: string): string =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  })

/** Device kinds in plain words. */
export const DEVICE: Record<string, string> = {
  desktop: 'Desktop',
  mobile: 'Phone',
  tablet: 'Tablet'
}

/** Lists rank by unique visitors (older data without visitor ids falls back to page views). */
export const byVisitors = (rows: VisitRow[] = []): { key: string; visits: number }[] =>
  rows.map((r) => ({ key: r.key, visits: r.visitors ?? r.visits }))

/** The traffic chart's series and their colours (shadcn Chart config). */
export const TRAFFIC_CHART = {
  visitors: { label: 'Visitors', color: 'var(--brand)' },
  pageViews: { label: 'Page views', color: 'var(--text-muted)' },
  errors: { label: 'Errors', color: 'var(--destructive)' }
}

/** Rows the top countries or cities list beside the map shows. */
export const PLACE_ROWS = 8

/** What the map shows: visitors per country, or a dot per city. */
export type Place = 'countries' | 'cities'
