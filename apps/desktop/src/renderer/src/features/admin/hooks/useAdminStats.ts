import { useState } from 'react'
import type { AdminStats as Stats } from '@shared/models'
import { useAdminStatsQuery } from '@renderer/queries/admin'
import { countRows, type BarRow } from '@renderer/features/hosting/lib/analytics-lists'
import {
  activityPoints,
  lastDays,
  LIST_ROWS,
  money,
  num,
  ofKind,
  osName,
  perDay,
  top,
  type ActivityPoint
} from '../lib/admin-stats'
import type { Kpi } from '../types'

/** Forge's admin stats for the chosen range: the tiles, chart lines, refresh and range picker. */
export function useAdminStats(): {
  days: number
  setDays: (days: number) => void
  data: Stats | undefined
  error: string | null
  isFetching: boolean
  refresh: () => void
  kpis: Kpi[]
  points: ActivityPoint[]
  versions: BarRow[]
  systems: BarRow[]
  countries: BarRow[]
  range: string
} {
  const [days, setDays] = useState(30)
  const q = useAdminStatsQuery(days)
  const data: Stats | undefined = q.data
  const error = q.error?.message ?? null

  const installs = (data?.downloads.forge?.daily ?? []).filter((r) => r.kind === 'install')
  const downloadsChart = perDay(days, installs)
  const activeChart = perDay(days, data?.usage?.daily ?? [])
  const newInRange = lastDays(data?.usage?.newInstalls ?? [], days)
  const checksChart = perDay(days, data?.updateChecks?.daily ?? [])
  const range = `${days} days`
  const hosting = data?.hosting ?? null

  // Every tile follows the selected range, except the ones that say "now".
  const kpis: Kpi[] = data
    ? [
        {
          label: 'Downloads',
          value: num(data.downloads.forge?.installs ?? null),
          sub: `${num(data.downloads.forge?.updates ?? null)} updates · GitHub’s file count: ${num(data.downloads.github.total)} (all time)`,
          title: `Installer downloads from Forge’s website in the last ${range}, once per network a day (Countries counts these too). Updates: installed copies updating, once per computer and version. GitHub’s file count covers every version since the first and includes these, updates, and anything that fetches release files (bots, scanners), so it isn’t a number of people.`
        },
        {
          label: 'Active installs',
          value: num(data.usage?.active.range ?? null),
          sub: data.updateChecks
            ? `${num(data.updateChecks.today)} networks checked for updates today`
            : undefined,
          title:
            'Installs that sent the daily anonymous heartbeat in the range. The line below: networks checking for updates per day (any version; counts networks, not installs).'
        },
        { label: 'New installs', value: data.usage ? num(newInRange) : '—' },
        {
          label: 'AI set up',
          value:
            data.usage?.aiReadyPercent === null || !data.usage
              ? '—'
              : `${data.usage.aiReadyPercent}%`
        },
        {
          label: 'Sites published',
          value: num(hosting?.sites ?? null),
          sub: hosting ? `+${num(hosting.newSites)} new in range` : undefined,
          title: 'Live sites now.'
        },
        {
          label: 'Publishers',
          value: num(hosting?.publishers ?? data.publishers),
          title: 'Accounts with at least one live site.'
        },
        { label: 'Custom domains', value: num(hosting?.domains ?? null), title: 'Connected now.' },
        {
          label: 'Plans',
          value: hosting ? `${num(hosting.pro)} Pro · ${num(hosting.free)} Free` : '—',
          title: 'Among publishers.'
        },
        { label: 'MRR', value: money(data.money?.mrr, data.money?.currency) },
        {
          label: 'Revenue',
          value: money(data.money?.revenueInRange, data.money?.currency),
          title: `Paid invoices in the last ${range}.`
        }
      ]
    : []

  return {
    days,
    setDays,
    data,
    error,
    isFetching: q.isFetching,
    refresh: () => void q.refetch(),
    kpis,
    points: activityPoints(activeChart, downloadsChart, checksChart),
    versions: countRows(top(data?.usage?.versions), LIST_ROWS),
    systems: countRows(top(data?.usage?.os), LIST_ROWS, osName),
    countries: countRows(top(ofKind(data?.downloads.forge?.countries, 'install')), LIST_ROWS),
    range
  }
}
