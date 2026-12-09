import { useEffect, useMemo, useState } from 'react'
import type { SiteAnalytics, VisitRow } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { TimeSeries, TopList, Widget } from './analytics/charts'
import { WorldMap } from './analytics/WorldMap'
import { fmt } from './analytics/format'
import { countryName } from './analytics/geo'

const RANGES = [
  { days: 7, label: '7d' },
  { days: 30, label: '30d' }
]

const dayLabel = (d: string): string =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  })

const DEVICE: Record<string, string> = { desktop: 'Computer', mobile: 'Phone', tablet: 'Tablet' }

/** Lists rank by unique visitors (older data without visitor ids falls back to page views). */
const byVisitors = (rows: VisitRow[] = []): { key: string; visits: number }[] =>
  rows.map((r) => ({ key: r.key, visits: r.visitors ?? r.visits }))

/** A Datadog-style dashboard for a site on Forge hosting. */
export function AnalyticsView({ projectId }: { projectId: string }): React.JSX.Element {
  const [days, setDays] = useState(7)
  const [data, setData] = useState<SiteAnalytics | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const [place, setPlace] = useState<'countries' | 'cities'>('countries')

  useEffect(() => {
    let alive = true
    void window.forge.hosting.analytics(projectId, days).then((r) => {
      if (!alive) return
      if (r.success) {
        setData(r.data)
        setError(null)
      } else setError(r.error.message)
    })
    return () => {
      alive = false
    }
  }, [projectId, days, tick])

  // New visits take a minute or two to arrive; keep the numbers fresh while the tab is open.
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 60_000)
    return () => clearInterval(t)
  }, [])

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

  return (
    <div className="dd-view">
      <div className="dd-toolbar">
        <h2 className="h2">Analytics</h2>
        <span className="dd-sub">Last {days} days</span>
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
        <button
          type="button"
          className="icon-btn"
          title="Refresh"
          onClick={() => setTick((t) => t + 1)}
        >
          <Icon name="refresh" />
        </button>
      </div>

      {error && <div className="msg-error">{error}</div>}
      {!data && !error && (
        <div className="thinking">
          <Icon name="loading" spin /> Loading…
        </div>
      )}

      {data && view && (
        <>
          {!data.visits && (
            <div className="callout">
              <Icon name="info" />
              <div>
                Publish the site again to start counting visitors by country, page and device. Sites
                published before today only report server requests.
              </div>
            </div>
          )}

          <div className="dd-kpis">
            <div className="dd-kpi" title="People on the site in the last 5 minutes">
              <span className="dd-kpi-label">
                <span className={cn('dd-live-dot', view.totals.live > 0 && 'on')} /> Live now
              </span>
              <span className="dd-kpi-value">{fmt(view.totals.live)}</span>
            </div>
            {[
              { label: 'Visitors', value: view.totals.visitors },
              { label: 'Page views', value: view.totals.views },
              { label: 'Countries', value: view.totals.countries },
              { label: 'Errors', value: view.totals.errors, bad: view.totals.errors > 0 }
            ].map((k) => (
              <div key={k.label} className="dd-kpi">
                <span className="dd-kpi-label">{k.label}</span>
                <span className={cn('dd-kpi-value', k.bad && 'bad')}>{fmt(k.value)}</span>
              </div>
            ))}
          </div>

          <Widget title="Traffic" sub="per day">
            <div className="dd-legend-row">
              <span>
                <i style={{ background: 'var(--chart-1)' }} /> Visitors
              </span>
              <span>
                <i style={{ background: 'var(--chart-2)' }} /> Page views
              </span>
              <span>
                <i style={{ background: 'var(--chart-err)' }} /> Errors
              </span>
            </div>
            <TimeSeries
              labels={view.labels}
              series={[
                { name: 'Visitors', color: 'var(--chart-1)', values: view.visitors, area: true },
                { name: 'Page views', color: 'var(--chart-2)', values: view.pageViews },
                { name: 'Errors', color: 'var(--chart-err)', values: view.errors }
              ]}
            />
          </Widget>

          <div className="dd-row dd-row-map">
            <Widget
              title="Where visitors come from"
              sub={`visitors by ${place === 'countries' ? 'country' : 'city'}`}
              actions={
                <div className="dd-range" role="tablist" aria-label="Show by">
                  {(['countries', 'cities'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      role="tab"
                      aria-selected={place === p}
                      className={cn(place === p && 'on')}
                      onClick={() => setPlace(p)}
                    >
                      {p === 'countries' ? 'Countries' : 'Cities'}
                    </button>
                  ))}
                </div>
              }
            >
              <WorldMap
                mode={place}
                rows={byVisitors(data.visits?.countries)}
                cities={(data.visits?.cities ?? []).map((c) => ({
                  ...c,
                  visits: c.visitors ?? c.visits
                }))}
              />
            </Widget>
            <Widget title={place === 'countries' ? 'Top countries' : 'Top cities'}>
              {place === 'countries' ? (
                <TopList
                  rows={byVisitors(data.visits?.countries)
                    .filter((c) => c.key !== 'XX')
                    .slice(0, 10)}
                  empty="No visitors yet."
                  label={countryName}
                />
              ) : (
                <TopList
                  rows={(data.visits?.cities ?? []).slice(0, 10).map((c) => ({
                    key: `${c.key}|${c.country}`,
                    visits: c.visitors ?? c.visits
                  }))}
                  empty="No cities yet. Cities are counted from today."
                  label={(k) => {
                    const [city, country] = k.split('|')
                    return `${city}, ${countryName(country)}`
                  }}
                />
              )}
            </Widget>
          </div>

          <div className="dd-row dd-row-3">
            <Widget title="Top pages">
              <TopList rows={byVisitors(data.visits?.pages)} empty="No visitors yet." />
            </Widget>
            <Widget title="Where they came from" sub="other sites linking here">
              <TopList
                rows={byVisitors(data.visits?.referrers).map((r) => ({
                  ...r,
                  key: r.key || '(typed the address or a bookmark)'
                }))}
                empty="No visitors yet."
              />
            </Widget>
            <Widget title="Devices">
              <TopList
                rows={byVisitors(data.visits?.devices)}
                empty="No visitors yet."
                label={(k) => DEVICE[k] ?? k}
              />
            </Widget>
          </div>

          <p className="dd-note">
            Visitors are unique people per day; page views count every page they open. Bots are left
            out, and no cookies or personal data are used. Errors come from Cloudflare.
          </p>
        </>
      )}
    </div>
  )
}
