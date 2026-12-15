import type { HostingPlan } from '@shared/models'
import { dollars } from '@renderer/features/hosting/lib/money'
import { day } from '../../lib/billing-format'
import { Hint } from '../layout/Hint'
import { BillingCallout } from './BillingCallout'
import { PlanCard } from './PlanCard'
import { PlanUsage } from './PlanUsage'

/** Billing › Plan: renewal, what's used of the plan, and the plans side by side. */
export function PlanPage({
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
        <div className="mb-[14px]">
          <BillingCallout>
            {plan.status === 'past_due'
              ? 'Your last payment failed. Update your card in Manage billing so Pro keeps working.'
              : plan.cancelsAtPeriodEnd
                ? `Pro is cancelled and ends on ${day(plan.renewsAt)}. Your sites stay online.`
                : `Pro renews automatically on ${day(plan.renewsAt)}.`}
          </BillingCallout>
        </div>
      )}
      {plan.sites && plan.domains && (
        <PlanUsage
          sites={plan.sites}
          domains={plan.domains}
          note={
            current === 'pro'
              ? `${plan.sites.used - plan.sites.included} additional × ${dollars(plan.sites.extraPrice)}/month`
              : undefined
          }
        />
      )}
      <div className="grid grid-cols-2 gap-3">
        {plan.plans.map((p) => (
          <PlanCard key={p.id} p={p} current={current} opening={opening} stripe={stripe} />
        ))}
      </div>
      {sent && current !== 'pro' && (
        <Hint>Finish in your browser. When you come back, this window shows your new plan.</Hint>
      )}
    </>
  )
}
