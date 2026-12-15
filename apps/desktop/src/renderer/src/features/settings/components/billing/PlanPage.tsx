import type { HostingPlan } from '@shared/models'
import { dollars } from '@renderer/features/hosting/lib/money'
import { day } from '../../lib/billing-format'
import { Hint } from '../layout/Hint'
import { BillingCallout } from './BillingCallout'
import { PlanCard } from './PlanCard'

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
      <div className="grid grid-cols-2 gap-3">
        {plan.plans.map((p) => (
          <PlanCard key={p.id} p={p} current={current} opening={opening} stripe={stripe} />
        ))}
      </div>
      {plan.sites && plan.domains && (
        <Hint>
          Sites: {plan.sites.used} of {plan.sites.included} included
          {current === 'pro' && plan.sites.used > plan.sites.included
            ? ` (${plan.sites.used - plan.sites.included} additional × ${dollars(plan.sites.extraPrice)}/month)`
            : ''}
          . Custom domains: {plan.domains.used} of {plan.domains.included}.
        </Hint>
      )}
      {sent && current !== 'pro' && (
        <Hint>Finish in your browser. When you come back, this window shows your new plan.</Hint>
      )}
    </>
  )
}
