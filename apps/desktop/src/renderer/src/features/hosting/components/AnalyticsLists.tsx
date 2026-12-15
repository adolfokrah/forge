import type { AnalyticsView } from '../hooks/useAnalytics'
import { AnalyticsPanel } from './AnalyticsPanel'
import { BarList } from './BarList'

/** The top lists: pages, where people came from, devices; then countries and cities. */
export function AnalyticsLists({ view }: { view: AnalyticsView }): React.JSX.Element {
  const { pages, referrers, devices, countries, cities } = view.lists
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        <AnalyticsPanel title="Top pages">
          <BarList rows={pages} empty="No visitors yet." />
        </AnalyticsPanel>
        <AnalyticsPanel title="Where they came from">
          <BarList rows={referrers} empty="No visitors yet." />
        </AnalyticsPanel>
        <AnalyticsPanel title="Devices">
          <BarList rows={devices} empty="No visitors yet." />
        </AnalyticsPanel>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <AnalyticsPanel title="Countries">
          <BarList rows={countries} empty="No visitors yet." />
        </AnalyticsPanel>
        <AnalyticsPanel title="Cities">
          <BarList rows={cities} empty="No cities yet. Cities are counted from today." />
        </AnalyticsPanel>
      </div>
    </>
  )
}
