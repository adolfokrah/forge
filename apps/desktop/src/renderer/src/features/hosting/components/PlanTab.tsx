import type { HostingPlan } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { dollars } from '../lib/money'
import { day } from '../lib/billing-format'
import { PlanCard } from './PlanCard'

/** Billing's Plan tab: renewal, what's used of the plan, and the plans side by side. */
export function PlanTab({
  plan,
  current,
  opening,
  sent,
  stripe
}: {
  plan: HostingPlan
  current: 'free' | 'pro' | null
  opening: boolean
  sent: boolean
  stripe: (kind: 'upgrade' | 'manage') => Promise<void>
}): React.JSX.Element {
  return (
    <>
      {current === 'pro' && plan.renewsAt && (
        <div className="billing-summary">
          <Icon name={plan.status === 'past_due' ? 'warning' : 'pass-filled'} />
          <span>
            {plan.status === 'past_due'
              ? 'Your last payment failed. Update your card in Manage billing so Pro keeps working.'
              : plan.cancelsAtPeriodEnd
                ? `Pro is cancelled and ends on ${day(plan.renewsAt)}. Your sites stay online.`
                : `Pro renews automatically on ${day(plan.renewsAt)}.`}
          </span>
        </div>
      )}
      {plan.sites && plan.domains && (
        <div className="billing-limits">
          <span>
            Sites: {plan.sites.used} of {plan.sites.included} included
            {current === 'pro' && plan.sites.used > plan.sites.included
              ? ` (${plan.sites.used - plan.sites.included} additional × ${dollars(plan.sites.extraPrice)}/month)`
              : ''}
          </span>
          <span>
            Custom domains: {plan.domains.used} of {plan.domains.included}
          </span>
        </div>
      )}
      <div className="plans">
        {plan.plans.map((p) => (
          <PlanCard key={p.id} p={p} current={current} opening={opening} stripe={stripe} />
        ))}
      </div>
      {sent && current !== 'pro' && (
        <p className="muted" style={{ margin: 0 }}>
          Finish in your browser. When you come back, this window shows your new plan.
        </p>
      )}
    </>
  )
}
