import type { SiteAnalytics } from '@shared/models'
import { DEVICE, byVisitors } from '../lib/analytics-format'
import { Widget } from './Widget'
import { TopList } from './TopList'

/** Top pages, the sites linking here, and devices. */
export function SourcesRow({ data }: { data: SiteAnalytics }): React.JSX.Element {
  return (
    <div className="dd-row dd-row-3">
      <Widget title="Top pages">
        <TopList rows={byVisitors(data.visits?.pages)} empty="No visitors yet." />
      </Widget>
      <Widget title="Where they came from" sub="other sites linking here">
        <TopList
          rows={byVisitors(data.visits?.referrers).map((r) => ({
            ...r,
            key: r.key || '(typed the address or a bookmark)'
          }))}
          empty="No visitors yet."
        />
      </Widget>
      <Widget title="Devices">
        <TopList
          rows={byVisitors(data.visits?.devices)}
          empty="No visitors yet."
          label={(k) => DEVICE[k] ?? k}
        />
      </Widget>
    </div>
  )
}
