import { TimeSeries } from '@renderer/features/hosting/components/TimeSeries'
import { Widget } from '@renderer/features/hosting/components/Widget'
import type { DailySeries } from '../types'

/** The main chart: active installs, downloads and update checks per day. */
export function ActivityWidget({
  activeChart,
  downloadsChart,
  checksChart
}: {
  activeChart: DailySeries
  downloadsChart: DailySeries
  checksChart: DailySeries
}): React.JSX.Element {
  return (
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
  )
}
