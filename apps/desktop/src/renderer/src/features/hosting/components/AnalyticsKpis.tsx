import { cn } from '@renderer/lib/cn'
import { fmt } from '../lib/number-format'
import type { AnalyticsView } from '../hooks/useAnalytics'

/** The dashboard's headline numbers: live now, visitors, page views, countries, errors. */
export function AnalyticsKpis({ view }: { view: AnalyticsView }): React.JSX.Element {
  return (
    <div className="dd-kpis">
      <div className="dd-kpi" title="People on the site in the last 5 minutes">
        <span className="dd-kpi-label">
          <span className={cn('dd-live-dot', view.totals.live > 0 && 'on')} /> Live now
        </span>
        <span className="dd-kpi-value">{fmt(view.totals.live)}</span>
      </div>
      {[
        { label: 'Visitors', value: view.totals.visitors },
        { label: 'Page views', value: view.totals.views },
        { label: 'Countries', value: view.totals.countries },
        { label: 'Errors', value: view.totals.errors, bad: view.totals.errors > 0 }
      ].map((k) => (
        <div key={k.label} className="dd-kpi">
          <span className="dd-kpi-label">{k.label}</span>
          <span className={cn('dd-kpi-value', k.bad && 'bad')}>{fmt(k.value)}</span>
        </div>
      ))}
    </div>
  )
}
