import { fmt } from '../lib/number-format'
import type { AnalyticsView } from '../hooks/useAnalytics'
import { KpiCard } from './KpiCard'

/** The headline numbers: visitors, page views, errors, and people on the site right now. */
export function AnalyticsKpis({
  view,
  days
}: {
  view: AnalyticsView
  days: number
}): React.JSX.Element {
  return (
    <div className="grid grid-cols-4 gap-2">
      <KpiCard
        label="Visitors"
        value={fmt(view.totals.visitors)}
        note={`Last ${days} days`}
        title="Unique people per day. Bots are left out; no cookies or personal data are used."
      />
      <KpiCard
        label="Page views"
        value={fmt(view.totals.views)}
        note={`Last ${days} days`}
        title="Every page people open."
      />
      <KpiCard
        label="Errors"
        value={fmt(view.totals.errors)}
        note="Server errors, from Cloudflare"
      />
      <KpiCard
        live
        label="Right now"
        value={fmt(view.totals.live)}
        note="People on the site in the last 5 minutes"
      />
    </div>
  )
}
