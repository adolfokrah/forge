import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useBilling, type BillingTab } from './hooks/useBilling'
import { useHostingActions } from './hooks/useHostingActions'
import { UsageTab } from './components/UsageTab'
import { PlanTab } from './components/PlanTab'
import { InvoicesTable } from './components/InvoicesTable'

/**
 * One Billing page in Settings: Plan (compare plans before paying), Usage (what the sites
 * used this month) or Invoices. Payment and card changes happen on Stripe's pages.
 */
export function BillingPage({ tab }: { tab: BillingTab }): React.JSX.Element {
  const { reason, plan, usage, error, opening, sent, load, stripe, current, signedOut, loading } =
    useBilling(tab)
  const { startSignIn, openInvoice } = useHostingActions()

  return (
    <div className="billing-page">
      <div className="billing-body">
        {tab === 'plan' && (
          <p className="muted" style={{ margin: 0 }}>
            Plans are for hosting your published sites. Forge itself is free; the AI runs on your
            own Claude or ChatGPT plan or API key, billed by them.
          </p>
        )}
        {reason && tab === 'plan' && (
          <div className="callout billing-reason">
            <Icon name="warning" />
            <div>{reason}</div>
          </div>
        )}
        {loading && (
          <div className="thinking">
            <Icon name="loading" spin /> Loading…
          </div>
        )}
        {signedOut && (
          <div className="billing-empty">
            <p style={{ margin: 0 }}>
              Hosting is linked to your GitHub sign-in, so your sites and plan follow you to any
              Mac.
            </p>
            <Button onClick={() => void startSignIn()}>
              <Icon name="github" size={14} /> Connect GitHub
            </Button>
          </div>
        )}

        {plan && tab === 'plan' && (
          <PlanTab plan={plan} current={current} opening={opening} sent={sent} stripe={stripe} />
        )}

        {tab === 'usage' && usage && (
          <UsageTab
            usage={usage}
            plan={plan}
            onUpgrade={() => void stripe('upgrade')}
            onChanged={load}
          />
        )}

        {tab === 'invoices' && usage && <InvoicesTable usage={usage} openInvoice={openInvoice} />}

        {error && <div className="msg-error">{error}</div>}
        <p className="muted plans-note">
          Payments and cards are handled by Stripe; Forge never sees your card. Prices exclude any
          taxes.
        </p>
      </div>
    </div>
  )
}
