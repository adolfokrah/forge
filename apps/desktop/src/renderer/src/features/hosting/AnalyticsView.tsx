import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { RANGES } from './lib/analytics-format'
import { useAnalytics } from './hooks/useAnalytics'
import { AnalyticsKpis } from './components/AnalyticsKpis'
import { TrafficWidget } from './components/TrafficWidget'
import { PlacesRow } from './components/PlacesRow'
import { SourcesRow } from './components/SourcesRow'

/** A Datadog-style dashboard for a site on Forge hosting. */
export function AnalyticsView({ projectId }: { projectId: string }): React.JSX.Element {
  const { days, setDays, place, setPlace, data, error, view, refetch } = useAnalytics(projectId)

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
        <button type="button" className="icon-btn" title="Refresh" onClick={() => void refetch()}>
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

          <AnalyticsKpis view={view} />

          <TrafficWidget view={view} />

          <PlacesRow data={data} place={place} setPlace={setPlace} />

          <SourcesRow data={data} />

          <p className="dd-note">
            Visitors are unique people per day; page views count every page they open. Bots are left
            out, and no cookies or personal data are used. Errors come from Cloudflare.
          </p>
        </>
      )}
    </div>
  )
}
