import type { BarRow } from '@renderer/features/hosting/lib/analytics-lists'
import { AnalyticsPanel } from '@renderer/features/hosting/components/AnalyticsPanel'
import { BarList } from '@renderer/features/hosting/components/BarList'

/** Versions, systems and countries, side by side. */
export function BreakdownWidgets({
  versions,
  systems,
  countries,
  days,
  range
}: {
  versions: BarRow[]
  systems: BarRow[]
  countries: BarRow[]
  days: number
  range: string
}): React.JSX.Element {
  const aside = (text: string): React.JSX.Element => (
    <span className="font-normal text-text-faint">{text}</span>
  )
  return (
    <div className="grid grid-cols-3 gap-2">
      <AnalyticsPanel title="Versions" aside={aside(`active installs, ${range}`)}>
        <BarList rows={versions} empty="No heartbeats yet." />
      </AnalyticsPanel>
      <AnalyticsPanel title="Systems" aside={aside(`active installs, ${range}`)}>
        <BarList rows={systems} empty="No heartbeats yet." />
      </AnalyticsPanel>
      <AnalyticsPanel title="Countries" aside={aside(`downloads, ${days} days`)}>
        <BarList rows={countries} empty="No downloads yet." />
      </AnalyticsPanel>
    </div>
  )
}
