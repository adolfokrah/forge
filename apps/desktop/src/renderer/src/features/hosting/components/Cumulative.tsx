import type { BillingUsage } from '@shared/models'
import { ITEMS } from '../lib/usage-format'
import { TimeSeries } from './TimeSeries'

/** Running total for the month against what the plan includes (dashed). */
export function Cumulative({
  usage,
  item
}: {
  usage: BillingUsage
  item: (typeof ITEMS)[number]
}): React.JSX.Element {
  const values = usage.daily.reduce<number[]>(
    (acc, d) => [...acc, (acc.at(-1) ?? 0) + d[item.key]],
    []
  )
  const included = usage.allowance[item.key]
  return (
    <div className="usage-chart">
      <h4>
        {item.label}
        <span className="muted"> · running total this month</span>
      </h4>
      <TimeSeries
        height={160}
        labels={usage.daily.map((d) =>
          new Date(`${d.date}T00:00:00Z`).toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'short',
            timeZone: 'UTC'
          })
        )}
        series={[
          { name: `Used${item.unit}`, color: 'var(--chart-1)', values, area: true },
          {
            name: `Included${item.unit}`,
            color: 'var(--fg-muted)',
            values: values.map(() => included),
            dashed: true
          }
        ]}
      />
    </div>
  )
}
