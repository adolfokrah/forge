import type { BillingUsage } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { ITEMS, money, num, perMillion } from '../lib/usage-format'

/** "How it's worked out": used, included, extra, price and amount for each kind of usage. */
export function UsageTable({ usage }: { usage: BillingUsage }): React.JSX.Element {
  return (
    <section>
      <h3 className="usage-h">How it&apos;s worked out</h3>
      <table className="billing-table">
        <thead>
          <tr>
            <th />
            <th className="num">Used</th>
            <th className="num">Included</th>
            <th className="num">Extra</th>
            <th>Price</th>
            <th className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((it) => {
            const l = usage.current[it.key]
            return (
              <tr key={it.key}>
                <td>{it.label}</td>
                <td className="num">
                  {num(l.used)}
                  {it.unit}
                </td>
                <td className="num">
                  {num(l.included)}
                  {it.unit}
                </td>
                <td className={cn('num', l.extra > 0 && 'bad')}>
                  {num(l.extra)}
                  {it.unit}
                </td>
                <td className="muted">
                  {usage.plan === 'pro' ? perMillion(l.pricePerMillion) : 'Never charged on Free'}
                </td>
                <td className="num">{money(l.cents)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
