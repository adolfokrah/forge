import { TRAFFIC_CHART } from '../lib/analytics-format'

/** The traffic chart's key: a short line in each series' colour. */
export function TrafficLegend(): React.JSX.Element {
  return (
    <span className="flex items-center gap-3 text-[12px] font-normal text-text-muted">
      {Object.entries(TRAFFIC_CHART).map(([key, s]) => (
        <span key={key} className="flex items-center gap-[6px]">
          <i className="h-[2px] w-[10px] rounded-full" style={{ background: s.color }} />
          {s.label}
        </span>
      ))}
    </span>
  )
}
