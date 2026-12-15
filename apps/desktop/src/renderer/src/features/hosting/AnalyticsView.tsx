import { Icon } from '@renderer/components/ui/Icon'
import { Alert, AlertDescription } from '@renderer/components/ui/alert'
import { Spinner } from '@renderer/components/ui/spinner'
import { useAnalytics } from './hooks/useAnalytics'
import { AnalyticsHeader } from './components/AnalyticsHeader'
import { AnalyticsKpis } from './components/AnalyticsKpis'
import { TrafficChart } from './components/TrafficChart'
import { AnalyticsLists } from './components/AnalyticsLists'
import { PlacesRow } from './components/PlacesRow'

/**
 * The Analytics tab (frames split-analytics): a live site's visitors at a glance: the
 * headline numbers, traffic per day, a world map of where they are, and the top lists.
 */
export function AnalyticsView({ projectId }: { projectId: string }): React.JSX.Element {
  const { days, setDays, place, setPlace, host, data, error, view, refetch } =
    useAnalytics(projectId)

  return (
    <div className="@container flex min-h-0 min-w-0 flex-1 flex-col gap-[10px] overflow-x-hidden overflow-y-auto px-[14px] py-3 text-[13.5px] leading-[1.6]">
      <AnalyticsHeader host={host} days={days} setDays={setDays} refresh={() => void refetch()} />

      {error && (
        <Alert variant="destructive" className="border-line">
          <Icon name="warning" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {!data && !error && (
        <div className="flex items-center gap-2 text-text-muted">
          <Spinner /> Loading…
        </div>
      )}

      {data && view && (
        <>
          {!data.visits && (
            <Alert className="border-line bg-ink-2">
              <Icon name="info" />
              <AlertDescription className="text-text-muted">
                Publish the site again to start counting visitors by country, page and device. Sites
                published before today only report server requests.
              </AlertDescription>
            </Alert>
          )}
          <AnalyticsKpis view={view} days={days} />
          <TrafficChart view={view} />
          <PlacesRow view={view} place={place} setPlace={setPlace} />
          <AnalyticsLists view={view} />
          <p className="text-[12px] text-text-faint">
            Visitors are unique people per day; page views count every page they open. Bots are left
            out, and no cookies or personal data are used. Errors come from Cloudflare.
          </p>
        </>
      )}
    </div>
  )
}
