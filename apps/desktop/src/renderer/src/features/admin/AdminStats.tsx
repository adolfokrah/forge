import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { AdminStats as Stats, CountRow } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { unwrap } from '@renderer/lib/query'
import { TimeSeries, TopList, Widget } from '@renderer/features/hosting/analytics/charts'

// Forge's own numbers, for Forge's admins only (Forge Cloud refuses everyone else):
// downloads, active installs, who set up an AI or published, and Pro revenue.

const RANGES = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' }
]

const num = (n: number | null | undefined): string =>
  n === null || n === undefined ? '—' : n.toLocaleString()
const money = (cents: number | undefined, currency = 'usd'): string =>
  cents === undefined
    ? '—'
    : (cents / 100).toLocaleString(undefined, {
        style: 'currency',
        currency: currency.toUpperCase()
      })

/** Day-by-day labels and values for the last `days` days (UTC), zero where nothing came in. */
function perDay(
  days: number,
  rows: { key: string; count: number }[]
): { labels: string[]; values: number[] } {
  const byDay = new Map<string, number>()
  for (const r of rows) {
    const day = r.key.slice(0, 10)
    byDay.set(day, (byDay.get(day) ?? 0) + r.count)
  }
  const labels: string[] = []
  const values: number[] = []
  const today = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i)
    )
    const key = d.toISOString().slice(0, 10)
    labels.push(
      d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })
    )
    values.push(byDay.get(key) ?? 0)
  }
  return { labels, values }
}

/** The total of per-day rows (keys "YYYY-MM-DD…") for the last `days` days. */
function lastDays(rows: CountRow[], days: number): number {
  return perDay(days, rows).values.reduce((n, v) => n + v, 0)
}

const top = (rows: CountRow[] | null | undefined): { key: string; visits: number }[] =>
  (rows ?? []).filter((r) => r.key).map((r) => ({ key: r.key, visits: r.count }))

/** Download rows split by kind come back per key; this adds the kinds together. */
const merged = (rows: (CountRow & { kind: string })[] | null | undefined): CountRow[] => {
  const by = new Map<string, number>()
  for (const r of rows ?? []) by.set(r.key, (by.get(r.key) ?? 0) + r.count)
  return [...by.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count)
}

export function AdminStats(): React.JSX.Element {
  const [days, setDays] = useState(30)
  const q = useQuery({
    queryKey: ['admin', 'stats', days],
    queryFn: () => unwrap(window.forge.hosting.adminStats(days)),
    staleTime: 60_000
  })
  const data: Stats | undefined = q.data
  const error = q.error?.message ?? null

  const installs = (data?.downloads.forge?.daily ?? []).filter((r) => r.kind === 'install')
  const downloadsChart = perDay(days, installs)
  const activeChart = perDay(days, data?.usage?.daily ?? [])
  const newWeek = lastDays(data?.usage?.newInstalls ?? [], 7)

  const kpis = data
    ? [
        {
          label: `Downloads (${days} days)`,
          value: num(data.downloads.forge?.installs ?? null),
          title: `From Forge’s website. GitHub, all time: ${num(data.downloads.github.total)}`
        },
        { label: 'Active today', value: num(data.usage?.active.today) },
        { label: 'Active 7 days', value: num(data.usage?.active.week) },
        { label: 'Active 30 days', value: num(data.usage?.active.month) },
        { label: 'New installs (7 days)', value: data.usage ? num(newWeek) : '—' },
        {
          label: 'AI set up',
          value:
            data.usage?.aiReadyPercent === null || !data.usage
              ? '—'
              : `${data.usage.aiReadyPercent}%`
        },
        { label: 'Publishers', value: num(data.publishers) },
        { label: 'Pro customers', value: num(data.money?.proCustomers) },
        { label: 'MRR', value: money(data.money?.mrr, data.money?.currency) },
        {
          label: 'Revenue this month',
          value: money(data.money?.revenueThisMonth, data.money?.currency)
        }
      ]
    : []

  return (
    <div className="dd-view admin-stats">
      <div className="dd-toolbar">
        <span className="dd-sub">Totals only. Anonymous installs; no names or emails.</span>
        <div className="dd-range" role="tablist" aria-label="Time range">
          {RANGES.map((r) => (
            <button
              key={r.days}
              type="button"
              role="tab"
              aria-selected={days === r.days}
              className={cn(days === r.days && 'on')}
              onClick={() => setDays(r.days)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <button type="button" className="icon-btn" title="Refresh" onClick={() => void q.refetch()}>
          <Icon name="refresh" spin={q.isFetching} />
        </button>
      </div>

      {error && <div className="msg-error">{error}</div>}
      {!data && !error && (
        <div className="thinking">
          <Icon name="loading" spin /> Loading…
        </div>
      )}

      {data && (
        <>
          <div className="dd-kpis">
            {kpis.map((k) => (
              <div key={k.label} className="dd-kpi" title={k.title}>
                <span className="dd-kpi-label">{k.label}</span>
                <span className="dd-kpi-value">{k.value}</span>
              </div>
            ))}
          </div>

          <Widget title="Downloads and active installs" sub="per day">
            <div className="dd-legend-row">
              <span>
                <i style={{ background: 'var(--chart-1)' }} /> Active installs
              </span>
              <span>
                <i style={{ background: 'var(--chart-2)' }} /> Downloads
              </span>
            </div>
            <TimeSeries
              labels={activeChart.labels}
              series={[
                {
                  name: 'Active installs',
                  color: 'var(--chart-1)',
                  values: activeChart.values,
                  area: true
                },
                { name: 'Downloads', color: 'var(--chart-2)', values: downloadsChart.values }
              ]}
            />
          </Widget>

          <div className="dd-row dd-row-3">
            <Widget title="Versions" sub="active installs, 30 days">
              <TopList rows={top(data.usage?.versions)} empty="No heartbeats yet." />
            </Widget>
            <Widget title="Systems" sub="active installs, 30 days">
              <TopList
                rows={top(data.usage?.os)}
                empty="No heartbeats yet."
                label={(k) => (k === 'mac' ? 'macOS' : k === 'windows' ? 'Windows' : 'Linux')}
              />
            </Widget>
            <Widget title="Countries" sub={`downloads, ${days} days`}>
              <TopList
                rows={top(merged(data.downloads.forge?.countries))}
                empty="No downloads yet."
              />
            </Widget>
          </div>
        </>
      )}
    </div>
  )
}
