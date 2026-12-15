import type { BillingUsage, HostingPlan } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { ITEMS, day } from '../lib/usage-format'
import { Bill } from './Bill'
import { Cumulative } from './Cumulative'
import { Alert } from './Alert'
import { SpendingLimit } from './SpendingLimit'
import { UsageTable } from './UsageTable'
import { SitesTable } from './SitesTable'

/** What the sites used this month, what it costs, and why. */
export function UsageTab({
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
      <p className="muted" style={{ margin: 0 }}>
        {day(usage.period.start)} to today. Starts again on {day(usage.period.end)}. Only visits
        that run your sites&apos; server code count (forms, sign-in, data); plain pages and images
        are always free.
      </p>

      {usage.paused.length > 0 && (
        <div className="callout billing-reason">
          <Icon name="warning" />
          <div>
            <b>{usage.paused.join(', ')}</b> {usage.paused.length > 1 ? 'are' : 'is'} paused until{' '}
            {day(usage.period.end)}. Visitors see a &quot;taking a short break&quot; page.{' '}
            {usage.pauseReason === 'cap' ? (
              <>
                Extra usage reached your spending limit. Raise or remove it below to bring them back
                now.
              </>
            ) : (
              <>
                Your sites used this month&apos;s free server allowance. Upgrade to Pro to bring{' '}
                {usage.paused.length > 1 ? 'them' : 'it'} back now.{' '}
                <Button className="btn-upgrade" onClick={onUpgrade}>
                  <Icon name="star-full" size={14} /> Choose Pro
                </Button>
              </>
            )}
          </div>
        </div>
      )}
      <Alert usage={usage} />

      <div className="usage-bills">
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

      <section>
        <h3 className="usage-h">Details</h3>
        <div className="usage-charts">
          {ITEMS.map((it) => (
            <Cumulative key={it.key} usage={usage} item={it} />
          ))}
        </div>
      </section>

      <UsageTable usage={usage} />

      <SitesTable usage={usage} />
    </>
  )
}
