import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import { Spinner } from '@renderer/components/ui/spinner'
import { useBilling, type BillingTab } from '../../hooks/useBilling'
import { Hint } from '../layout/Hint'
import { BillingCallout } from './BillingCallout'
import { BillingHeader } from './BillingHeader'
import { InvoicesPage } from './InvoicesPage'
import { PlanPage } from './PlanPage'
import { UsagePage } from './UsagePage'

/**
 * One Billing page in Settings: Plan (compare plans before paying), Usage (what the sites
 * used this month) or Invoices. Payment and card changes happen on Stripe's pages.
 */
export function BillingPage({ tab }: { tab: BillingTab }): React.JSX.Element {
  const b = useBilling(tab)
  return (
    <>
      <BillingHeader tab={tab} usage={b.usage} />
      {b.reason && tab === 'plan' && (
        <div className="mb-[14px]">
          <BillingCallout>{b.reason}</BillingCallout>
        </div>
      )}
      {b.loading && (
        <p className="flex items-center gap-2 text-[12.5px] text-text-muted">
          <Spinner className="size-3.5" /> Loading…
        </p>
      )}
      {b.signedOut && (
        <div className="flex flex-col items-start gap-3 rounded-[12px] border border-line bg-ink-2 p-4 text-[12.5px] text-text-muted">
          Hosting is linked to your GitHub sign-in, so your sites and plan follow you to any
          computer.
          <Button size="sm" onClick={() => void b.startSignIn()}>
            <Icon name="github" size={14} /> Connect GitHub
          </Button>
        </div>
      )}
      {b.plan && tab === 'plan' && (
        <PlanPage
          plan={b.plan}
          current={b.current}
          opening={b.opening}
          sent={b.sent}
          stripe={b.stripe}
        />
      )}
      {tab === 'usage' && b.usage && (
        <UsagePage
          usage={b.usage}
          plan={b.plan}
          onUpgrade={() => void b.stripe('upgrade')}
          onChanged={b.load}
        />
      )}
      {tab === 'invoices' && b.usage && (
        <InvoicesPage
          usage={b.usage}
          openInvoice={b.openInvoice}
          onManage={b.current === 'pro' ? () => void b.stripe('manage') : null}
        />
      )}
      {b.error && !b.signedOut && <p className="mt-3 text-[12px] text-destructive">{b.error}</p>}
      <Hint className="mt-4">
        Payments and cards are handled by Stripe; Forge never sees your card. Prices exclude any
        taxes.
      </Hint>
    </>
  )
}
