import { useMemo, useState } from 'react'
import type { SiteAnalytics } from '@shared/models'
import { useSiteAnalytics } from '@renderer/queries/hosting'
import { dayLabel } from '../lib/analytics-format'

/** The analytics dashboard's per-day series and totals. */
export interface AnalyticsView {
  labels: string[]
  visitors: number[]
  pageViews: number[]
  requests: number[]
  errors: number[]
  totals: {
    visitors: number
    views: number
    live: number
    requests: number
    errors: number
    countries: number
  }
}

/** The analytics dashboard: its range, map mode, numbers, and looking again. */
export function useAnalytics(projectId: string): {
  days: number
  setDays: (days: number) => void
  place: 'countries' | 'cities'
  setPlace: (place: 'countries' | 'cities') => void
  data: SiteAnalytics | null
  error: string | null
  view: AnalyticsView | null
  refetch: () => Promise<unknown>
} {
  const [days, setDays] = useState(7)
  const [place, setPlace] = useState<'countries' | 'cities'>('countries')
  const q = useSiteAnalytics(projectId, days)
  const data: SiteAnalytics | null = q.data ?? null
  const error = q.error?.message ?? null

  const view = useMemo(() => {
    if (!data) return null
    const dates = data.series.map((d) => d.date)
    const daily = new Map((data.visits?.daily ?? []).map((r) => [r.key.slice(0, 10), r]))
    const visitors = dates.map((d) => daily.get(d)?.visitors ?? 0)
    const pageViews = dates.map((d) => daily.get(d)?.visits ?? 0)
    const requests = data.series.map((d) => d.requests)
    const errors = data.series.map((d) => d.errors)
    const sum = (a: number[]): number => a.reduce((n, v) => n + v, 0)
    return {
      labels: dates.map(dayLabel),
      visitors,
      pageViews,
      requests,
      errors,
      totals: {
        visitors: sum(visitors),
        views: sum(pageViews),
        live: data.visits?.live?.[0]?.visitors ?? 0,
        requests: sum(requests),
        errors: sum(errors),
        countries: (data.visits?.countries ?? []).filter((c) => c.key !== 'XX').length
      }
    }
  }, [data])

  return { days, setDays, place, setPlace, data, error, view, refetch: q.refetch }
}
