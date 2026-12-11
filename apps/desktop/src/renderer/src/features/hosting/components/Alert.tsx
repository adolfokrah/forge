import type { BillingUsage, UsageLine } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { ITEMS, day, perMillion } from '../lib/usage-format'

/** A warning once the sites have used 80% of anything the plan includes. */
export function Alert({ usage }: { usage: BillingUsage }): React.JSX.Element | null {
  const worst = ITEMS.map((it) => ({ it, l: usage.current[it.key] as UsageLine })).sort(
    (a, b) => b.l.used / b.l.included - a.l.used / a.l.included
  )[0]
  const share = worst.l.used / worst.l.included
  if (share < 0.8) return null
  const pct = Math.round(share * 100)
  return (
    <div className="callout billing-reason">
      <Icon name="warning" />
      <div>
        Your sites have used {pct}% of the {worst.it.label.toLowerCase()} your plan includes this
        month.{' '}
        {usage.plan === 'pro'
          ? `Anything above it costs ${perMillion(usage.current[worst.it.key].pricePerMillion)}, added to your next invoice.`
          : `If it goes over, sites with server code pause until ${day(usage.period.end)}. Pro includes 20× more.`}
      </div>
    </div>
  )
}
