import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'
import { refreshHosting, watchPlanChange } from '@renderer/queries/hosting'
import type { BillingUsage, HostingPlan } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { useUi, type BillingTab } from '@renderer/stores/ui'
import { useGitHub } from '@renderer/stores/github'
import { UsageTab } from './UsageTab'

const money = (cents: number, currency: string): string =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: cents % 100 ? 2 : 0
  }).format(cents / 100)

const day = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

const TABS: { id: BillingTab; label: string }[] = [
  { id: 'plan', label: 'Plan' },
  { id: 'usage', label: 'Usage' },
  { id: 'invoices', label: 'Invoices' }
]

const INVOICE_STATUS: Record<string, string> = {
  paid: 'Paid',
  open: 'Waiting for payment',
  void: 'Cancelled',
  uncollectible: 'Not paid'
}

/**
 * Hosting & billing: compare plans before paying, see what the sites used this
 * month, and every invoice. Payment and card changes happen on Stripe's pages.
 */
export function BillingView({
  billing
}: {
  billing: { tab: BillingTab; reason: string | null }
}): React.JSX.Element {
  const close = useUi((s) => s.closeBilling)
  const [tab, setTab] = useState<BillingTab>(billing.tab)
  // Asked fresh from Stripe each time, and again when the window comes back (from paying
  // or managing billing in the browser), so the new plan and invoices show.
  const planQ = useQuery({
    queryKey: ['hosting', 'plan', 'fresh'],
    queryFn: () => unwrap(window.forge.hosting.plan(true)),
    staleTime: 0,
    refetchOnWindowFocus: 'always'
  })
  const usageQ = useQuery({
    queryKey: ['hosting', 'usage'],
    queryFn: () => unwrap(window.forge.hosting.usage()),
    staleTime: 0,
    refetchOnWindowFocus: 'always'
  })
  const plan: HostingPlan | null = planQ.data ?? null
  const usage: BillingUsage | null = usageQ.data ?? null
  const [actionError, setError] = useState<string | null>(null)
  const error = actionError ?? planQ.error?.message ?? usageQ.error?.message ?? null
  const [opening, setOpening] = useState(false)
  const [sent, setSent] = useState(false)
  const load = (): void => void refreshHosting()

  const stripe = async (kind: 'upgrade' | 'manage'): Promise<void> => {
    setOpening(true)
    setError(null)
    const r = await window.forge.hosting.billing(kind)
    setOpening(false)
    if (r.success) {
      setSent(true)
      watchPlanChange()
    } else setError(r.error.message)
  }
  const current = plan?.plan ?? null
  const signedOut = !!error && /github/i.test(error)
  const loading = !error && (tab === 'plan' ? !plan : !usage)

  return (
    <div className="billing-view">
      <div className="billing-inner">
        <div className="billing-head">
          <h2 className="h2">Hosting &amp; billing</h2>
          <span className="muted">Your plan covers all your published sites.</span>
        </div>
        <div className="billing-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={cn(tab === t.id && 'on')}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="billing-body">
          {billing.reason && tab === 'plan' && (
            <div className="callout billing-reason">
              <Icon name="warning" />
              <div>{billing.reason}</div>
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
              <Button
                onClick={() => {
                  close()
                  void useGitHub.getState().startSignIn()
                }}
              >
                <Icon name="github" size={14} /> Connect GitHub
              </Button>
            </div>
          )}

          {plan && tab === 'plan' && (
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
              <div className="plans">
                {plan.plans.map((p) => {
                  const mine = current === p.id
                  return (
                    <section
                      key={p.id}
                      className={cn('plan-card', p.id === 'pro' && 'featured', mine && 'mine')}
                    >
                      <header>
                        <h3>{p.name}</h3>
                        {mine && <span className="plan-tag">Your plan</span>}
                      </header>
                      <div className="plan-price">
                        {p.amount ? (
                          <>
                            <b>{money(p.amount, p.currency)}</b>
                            <span className="muted"> / month</span>
                          </>
                        ) : (
                          <b>Free</b>
                        )}
                      </div>
                      <ul>
                        {p.features.map((f) => (
                          <li key={f}>
                            <Icon name="check" size={14} />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="plan-action">
                        {p.id === 'pro' ? (
                          mine ? (
                            <Button
                              variant="secondary"
                              disabled={opening}
                              onClick={() => void stripe('manage')}
                            >
                              <Icon name="credit-card" size={14} /> Manage billing
                            </Button>
                          ) : (
                            <Button disabled={opening} onClick={() => void stripe('upgrade')}>
                              <Icon
                                name={opening ? 'loading' : 'star-full'}
                                spin={opening}
                                size={14}
                              />{' '}
                              Choose Pro
                            </Button>
                          )
                        ) : (
                          mine && <span className="muted">You&apos;re on this plan.</span>
                        )}
                      </div>
                    </section>
                  )
                })}
              </div>
              {sent && current !== 'pro' && (
                <p className="muted" style={{ margin: 0 }}>
                  Finish in your browser. When you come back, this window shows your new plan.
                </p>
              )}
            </>
          )}

          {tab === 'usage' && usage && (
            <UsageTab
              usage={usage}
              plan={plan}
              onUpgrade={() => void stripe('upgrade')}
              onChanged={load}
            />
          )}

          {tab === 'invoices' &&
            usage &&
            (usage.invoices.length ? (
              <table className="billing-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Invoice</th>
                    <th className="num">Amount</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {usage.invoices.map((i) => (
                    <tr key={`${i.number}-${i.date}`}>
                      <td>{day(i.date)}</td>
                      <td className="muted">{i.number ?? '—'}</td>
                      <td className="num">{money(i.amount, i.currency)}</td>
                      <td className={cn(i.status === 'open' && 'bad')}>
                        {INVOICE_STATUS[i.status] ?? i.status}
                      </td>
                      <td>
                        {i.url && (
                          <a
                            className="link"
                            onClick={() => void window.forge.hosting.invoice(i.url!)}
                          >
                            {i.status === 'open' ? 'Pay' : 'View'}
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                No invoices yet. They appear here after your first payment for Pro.
              </p>
            ))}

          {error && <div className="msg-error">{error}</div>}
          <p className="muted plans-note">
            Payments and cards are handled by Stripe; Forge never sees your card. Prices exclude any
            taxes.
          </p>
        </div>
      </div>
    </div>
  )
}
