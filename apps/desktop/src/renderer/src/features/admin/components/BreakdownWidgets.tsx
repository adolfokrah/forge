import type { AdminStats } from '@shared/models'
import { TopList } from '@renderer/features/hosting/components/TopList'
import { Widget } from '@renderer/features/hosting/components/Widget'
import { ofKind, top } from '../lib/admin-stats'

/** Versions, systems and countries, side by side. */
export function BreakdownWidgets({
  data,
  days,
  range
}: {
  data: AdminStats
  days: number
  range: string
}): React.JSX.Element {
  return (
    <div className="dd-row dd-row-3">
      <Widget title="Versions" sub={`active installs, ${range}`}>
        <TopList rows={top(data.usage?.versions)} empty="No heartbeats yet." />
      </Widget>
      <Widget title="Systems" sub={`active installs, ${range}`}>
        <TopList
          rows={top(data.usage?.os)}
          empty="No heartbeats yet."
          label={(k) => (k === 'mac' ? 'macOS' : k === 'windows' ? 'Windows' : 'Linux')}
        />
      </Widget>
      <Widget title="Countries" sub={`downloads, ${days} days`}>
        <TopList
          rows={top(ofKind(data.downloads.forge?.countries, 'install'))}
          empty="No downloads yet."
        />
      </Widget>
    </div>
  )
}
