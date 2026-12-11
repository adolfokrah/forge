import type { AnalyticsView } from '../hooks/useAnalytics'
import { Widget } from './Widget'
import { TimeSeries } from './TimeSeries'

/** Visitors, page views and errors per day. */
export function TrafficWidget({ view }: { view: AnalyticsView }): React.JSX.Element {
  return (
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
  )
}
