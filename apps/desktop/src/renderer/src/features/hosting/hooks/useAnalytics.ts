import { useMemo, useState } from 'react'
import type { SiteAnalytics } from '@shared/models'
import { useDomainsInfo, useHostingStatus, useSiteAnalytics } from '@renderer/queries/hosting'
import {
  DEVICE,
  LIST_ROWS,
  PLACE_ROWS,
  byVisitors,
  dayLabel,
  type Place
} from '../lib/analytics-format'
import { countRows, shareRows, type BarRow } from '../lib/analytics-lists'
import { countryName } from '../lib/geo'
import { mainHost } from '../lib/publish-menu'
import type { MapCity } from '../types'

/** The analytics dashboard's per-day series, totals, map and top lists. */
export interface AnalyticsView {
  /** One point per day for the traffic chart. */
  points: { label: string; visitors: number; pageViews: number; errors: number }[]
  totals: { visitors: number; views: number; live: number; errors: number; countries: number }
  /** The map's countries (by unique visitors) and cities. */
  map: { countries: { key: string; visits: number }[]; cities: MapCity[] }
  lists: {
    pages: BarRow[]
    referrers: BarRow[]
    devices: BarRow[]
    countries: BarRow[]
    cities: BarRow[]
  }
}

/** The analytics dashboard: its range, map mode, the site's address, its numbers, and looking again. */
export function useAnalytics(projectId: string): {
  days: number
  setDays: (days: number) => void
  place: Place
  setPlace: (place: Place) => void
  host: string | null
  data: SiteAnalytics | null
  error: string | null
  view: AnalyticsView | null
  refetch: () => Promise<unknown>
} {
  const [days, setDays] = useState(7)
  const [place, setPlace] = useState<Place>('countries')
  const q = useSiteAnalytics(projectId, days)
  const site = useHostingStatus(projectId)?.site
  // Visits through every address count; the label names the one the site is known by.
  const domains = useDomainsInfo(projectId, !!site).data?.domains
  const data: SiteAnalytics | null = q.data ?? null
  const error = q.error?.message ?? null

  const view = useMemo((): AnalyticsView | null => {
    if (!data) return null
    const daily = new Map((data.visits?.daily ?? []).map((r) => [r.key.slice(0, 10), r]))
    const points = data.series.map((d) => ({
      label: dayLabel(d.date),
      visitors: daily.get(d.date)?.visitors ?? 0,
      pageViews: daily.get(d.date)?.visits ?? 0,
      errors: d.errors
    }))
    const sum = (a: number[]): number => a.reduce((n, v) => n + v, 0)
    const v = data.visits
    const countries = byVisitors(v?.countries).filter((c) => c.key !== 'XX')
    const cities = (v?.cities ?? []).map((c) => ({ ...c, visits: c.visitors ?? c.visits }))
    return {
      points,
      totals: {
        visitors: sum(points.map((p) => p.visitors)),
        views: sum(points.map((p) => p.pageViews)),
        live: v?.live?.[0]?.visitors ?? 0,
        errors: sum(points.map((p) => p.errors)),
        countries: countries.length
      },
      map: { countries: byVisitors(v?.countries), cities },
      lists: {
        pages: countRows(byVisitors(v?.pages), LIST_ROWS),
        referrers: countRows(byVisitors(v?.referrers), LIST_ROWS, (k) => k || 'Direct'),
        devices: shareRows(byVisitors(v?.devices), LIST_ROWS, (k) => DEVICE[k] ?? k),
        countries: countRows(countries, PLACE_ROWS, countryName),
        cities: countRows(
          cities.map((c) => ({ key: `${c.key}|${c.country}`, visits: c.visits })),
          PLACE_ROWS,
          (k) => {
            const [city, country] = k.split('|')
            return `${city}, ${countryName(country)}`
          }
        )
      }
    }
  }, [data])

  return {
    days,
    setDays,
    place,
    setPlace,
    host: site ? mainHost(site, domains ?? []) : null,
    data,
    error,
    view,
    refetch: q.refetch
  }
}
