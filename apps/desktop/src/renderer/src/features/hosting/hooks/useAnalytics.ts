import { useMemo, useState } from 'react'
import type { SiteAnalytics } from '@shared/models'
import { useHostingStatus, useSiteAnalytics } from '@renderer/queries/hosting'
import { DEVICE, LIST_ROWS, byVisitors, dayLabel } from '../lib/analytics-format'
import { countRows, shareRows, type BarRow } from '../lib/analytics-lists'
import { countryName } from '../lib/geo'

/** The analytics dashboard's per-day series, totals and top lists. */
export interface AnalyticsView {
  /** One point per day for the traffic chart. */
  points: { label: string; visitors: number; pageViews: number }[]
  totals: { visitors: number; views: number; live: number; errors: number }
  lists: {
    pages: BarRow[]
    referrers: BarRow[]
    devices: BarRow[]
    countries: BarRow[]
    cities: BarRow[]
  }
}

/** The analytics dashboard: its range, the site's address, its numbers, and looking again. */
export function useAnalytics(projectId: string): {
  days: number
  setDays: (days: number) => void
  host: string | null
  data: SiteAnalytics | null
  error: string | null
  view: AnalyticsView | null
  refetch: () => Promise<unknown>
} {
  const [days, setDays] = useState(7)
  const q = useSiteAnalytics(projectId, days)
  const site = useHostingStatus(projectId)?.site
  const data: SiteAnalytics | null = q.data ?? null
  const error = q.error?.message ?? null

  const view = useMemo((): AnalyticsView | null => {
    if (!data) return null
    const dates = data.series.map((d) => d.date)
    const daily = new Map((data.visits?.daily ?? []).map((r) => [r.key.slice(0, 10), r]))
    const points = dates.map((d) => ({
      label: dayLabel(d),
      visitors: daily.get(d)?.visitors ?? 0,
      pageViews: daily.get(d)?.visits ?? 0
    }))
    const sum = (a: number[]): number => a.reduce((n, v) => n + v, 0)
    const v = data.visits
    return {
      points,
      totals: {
        visitors: sum(points.map((p) => p.visitors)),
        views: sum(points.map((p) => p.pageViews)),
        live: v?.live?.[0]?.visitors ?? 0,
        errors: sum(data.series.map((d) => d.errors))
      },
      lists: {
        pages: countRows(byVisitors(v?.pages), LIST_ROWS),
        referrers: countRows(byVisitors(v?.referrers), LIST_ROWS, (k) => k || 'Direct'),
        devices: shareRows(byVisitors(v?.devices), LIST_ROWS, (k) => DEVICE[k] ?? k),
        countries: countRows(
          byVisitors(v?.countries).filter((c) => c.key !== 'XX'),
          LIST_ROWS,
          countryName
        ),
        cities: countRows(
          (v?.cities ?? []).map((c) => ({
            key: `${c.key}|${c.country}`,
            visits: c.visitors ?? c.visits
          })),
          LIST_ROWS,
          (k) => k.split('|')[0]
        )
      }
    }
  }, [data])

  return {
    days,
    setDays,
    host: site ? site.url.replace(/^https?:\/\//, '') : null,
    data,
    error,
    view,
    refetch: q.refetch
  }
}
