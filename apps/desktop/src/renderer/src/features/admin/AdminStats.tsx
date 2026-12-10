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

/** Download rows of one kind (website installs, or updates), biggest first. */
const ofKind = (
  rows: (CountRow & { kind: string })[] | null | undefined,
  kind: 'install' | 'update'
): CountRow[] =>
  (rows ?? [])
    .filter((r) => r.kind === kind)
    .map(({ key, count }) => ({ key, count }))
    .sort((a, b) => b.count - a.count)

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
  const newInRange = lastDays(data?.usage?.newInstalls ?? [], days)
  const checksChart = perDay(days, data?.updateChecks?.daily ?? [])
  const range = `${days} days`
  const hosting = data?.hosting ?? null

  // Every tile follows the selected range, except the ones that say "now".
  const kpis: { label: string; value: string; sub?: string; title?: string }[] = data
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
                {k.sub && <span className="dd-kpi-sub">{k.sub}</span>}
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
              <span title="Networks checking for updates, any version (counts networks, not installs; includes versions before 0.1.5)">
                <i style={{ background: 'var(--chart-3)' }} /> Update checks
              </span>
            </div>
            <small className="muted">
              Update checks count networks, not installs; they include versions before 0.1.5.
            </small>
            <TimeSeries
              labels={activeChart.labels}
              series={[
                {
                  name: 'Active installs',
                  color: 'var(--chart-1)',
                  values: activeChart.values,
                  area: true
                },
                { name: 'Downloads', color: 'var(--chart-2)', values: downloadsChart.values },
                {
                  name: 'Update checks (networks)',
                  color: 'var(--chart-3)',
                  values: checksChart.values
                }
              ]}
            />
          </Widget>

          <div className="dd-row dd-row-3">
            <Widget title="Versions" sub={`active installs, ${range}`}>
              <TopList rows={top(data.usage?.versions)} empty="No heartbeats yet." />
            </Widget>
            <Widget title="Systems" sub={`active installs, ${range}`}>
              <TopList
                rows={top(data.usage?.os)}
                empty="No heartbeats yet."
                label={(k) => (k === 'mac' ? 'macOS' : k === 'windows' ? 'Windows' : 'Linux')}
              />
            </Widget>
            <Widget title="Countries" sub={`downloads, ${days} days`}>
              <TopList
                rows={top(ofKind(data.downloads.forge?.countries, 'install'))}
                empty="No downloads yet."
              />
            </Widget>
          </div>
        </>
      )}
    </div>
  )
}
