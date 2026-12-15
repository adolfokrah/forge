import { fmt } from '../lib/number-format'
import type { AnalyticsView } from '../hooks/useAnalytics'
import { KpiCard } from './KpiCard'

/** The headline numbers: people on the site now, visitors, page views, countries, errors. */
export function AnalyticsKpis({
  view,
  days
}: {
  view: AnalyticsView
  days: number
}): React.JSX.Element {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2">
      <KpiCard
        live
        label="Right now"
        value={fmt(view.totals.live)}
        note="People on the site in the last 5 minutes"
      />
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
      <KpiCard label="Countries" value={fmt(view.totals.countries)} note="Where visitors were" />
      <KpiCard
        label="Errors"
        value={fmt(view.totals.errors)}
        bad={view.totals.errors > 0}
        note="Server errors, from Cloudflare"
      />
    </div>
  )
}
