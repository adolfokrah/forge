import type { BillingUsage, HostingPlan } from '@shared/models'
import { ITEMS, day } from '../../lib/usage-format'
import { Bill } from './Bill'
import { PausedCallout } from './PausedCallout'
import { SitesTable } from './SitesTable'
import { SpendingLimit } from './SpendingLimit'
import { UsageAlert } from './UsageAlert'
import { UsageChart } from './UsageChart'
import { UsageSection } from './UsageSection'
import { UsageTable } from './UsageTable'

/** Billing › Usage: what the sites used this month, what it costs, and why. */
export function UsagePage({
  usage,
  plan,
  onUpgrade,
  onChanged
}: {
  usage: BillingUsage
  plan: HostingPlan | null
  onUpgrade: () => void
  /** Something changed (the spending limit): load usage again. */
  onChanged: () => void
}): React.JSX.Element {
  const base = usage.plan === 'pro' ? (plan?.plans.find((p) => p.id === 'pro')?.amount ?? 0) : 0
  return (
    <>
      <PausedCallout usage={usage} onUpgrade={onUpgrade} />
      <UsageAlert usage={usage} />
      <div className="grid grid-cols-2 gap-3">
        <Bill
          title="This month so far"
          bill={usage.current}
          base={base}
          plan={usage.plan}
          totalLabel="So far"
          extraSites={usage.extraSites}
        />
        <Bill
          title="Estimated for the month"
          bill={usage.estimate}
          base={base}
          plan={usage.plan}
          totalLabel={`Estimated on ${day(usage.period.end)}`}
          extraSites={usage.extraSites}
        />
      </div>
      {usage.plan === 'pro' && (
        <SpendingLimit key={String(usage.cap)} usage={usage} onChanged={onChanged} />
      )}
      <UsageSection title="Details">
        <div className="grid grid-cols-2 gap-3">
          {ITEMS.map((it) => (
            <UsageChart key={it.key} usage={usage} item={it} />
          ))}
        </div>
      </UsageSection>
      <UsageTable usage={usage} />
      <SitesTable usage={usage} />
    </>
  )
}
