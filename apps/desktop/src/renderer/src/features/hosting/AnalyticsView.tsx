import { Icon } from '@renderer/components/ui/Icon'
import { Alert, AlertDescription } from '@renderer/components/ui/alert'
import { Spinner } from '@renderer/components/ui/spinner'
import { useAnalytics } from './hooks/useAnalytics'
import { AnalyticsHeader } from './components/AnalyticsHeader'
import { AnalyticsKpis } from './components/AnalyticsKpis'
import { TrafficChart } from './components/TrafficChart'
import { AnalyticsLists } from './components/AnalyticsLists'

/** The Analytics tab (frames split-analytics): a live site's visitors at a glance. */
export function AnalyticsView({ projectId }: { projectId: string }): React.JSX.Element {
  const { days, setDays, host, data, error, view, refetch } = useAnalytics(projectId)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[10px] overflow-y-auto px-[14px] py-3 text-[12.5px] leading-[1.6]">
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
          <AnalyticsLists view={view} />
        </>
      )}
    </div>
  )
}
