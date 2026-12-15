import type { AnalyticsView } from '../hooks/useAnalytics'
import { AnalyticsPanel } from './AnalyticsPanel'
import { BarList } from './BarList'

/** The top lists: pages, the sites linking here, and devices. */
export function AnalyticsLists({ view }: { view: AnalyticsView }): React.JSX.Element {
  const { pages, referrers, devices } = view.lists
  return (
    <div className="grid grid-cols-1 gap-2 @[720px]:grid-cols-3">
      <AnalyticsPanel title="Top pages">
        <BarList rows={pages} empty="No visitors yet." />
      </AnalyticsPanel>
      <AnalyticsPanel title="Where they came from" sub="other sites linking here">
        <BarList rows={referrers} empty="No visitors yet." />
      </AnalyticsPanel>
      <AnalyticsPanel title="Devices">
        <BarList rows={devices} empty="No visitors yet." />
      </AnalyticsPanel>
    </div>
  )
}
