import type { UsageBill } from '@shared/models'
import { ITEMS, money, short } from '../lib/usage-format'

/** Plan price plus the extra, as rows beside a big total (like a receipt). */
export function Bill({
  title,
  bill,
  base,
  plan,
  totalLabel,
  extraSites
}: {
  title: string
  bill: UsageBill
  base: number
  plan: 'free' | 'pro'
  totalLabel: string
  /** Pro's additional sites this month (by the month's peak), when there are any. */
  extraSites?: { peak: number; billable: number; cents: number }
}): React.JSX.Element {
  const sitesCents = extraSites?.billable ? extraSites.cents : 0
  return (
    <section>
      <h3 className="usage-h">{title}</h3>
      <div className="usage-box">
        <div className="usage-rows">
          <div>
            <span>{plan === 'pro' ? 'Pro plan' : 'Free plan'}</span>
            <b>{money(base)}</b>
          </div>
          {ITEMS.map((it) => {
            const l = bill[it.key]
            return (
              <div key={it.key}>
                <span>
                  {it.label}
                  <small>
                    {short(l.used)}
                    {it.unit} of {short(l.included)}
                    {it.unit} included
                    {l.extra > 0 && plan === 'pro' && `, ${short(l.extra)}${it.unit} extra`}
                  </small>
                </span>
                <b>{money(l.cents)}</b>
              </div>
            )
          })}
          {extraSites && extraSites.billable > 0 && (
            <div>
              <span>
                Additional sites
                <small>
                  {extraSites.billable} × {money(extraSites.cents / extraSites.billable)}/month
                  (most live this month: {extraSites.peak})
                </small>
              </span>
              <b>{money(extraSites.cents)}</b>
            </div>
          )}
        </div>
        <div className="usage-total">
          <span>{totalLabel}</span>
          <b>{money(base + bill.cents + sitesCents)}</b>
        </div>
      </div>
    </section>
  )
}
