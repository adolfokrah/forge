import type { BillingUsage } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { INVOICE_STATUS, day, money } from '../lib/billing-format'

/** Billing's Invoices tab: each invoice with a link to view or pay it. */
export function InvoicesTable({
  usage,
  openInvoice
}: {
  usage: BillingUsage
  openInvoice: (url: string) => Promise<unknown>
}): React.JSX.Element {
  return usage.invoices.length ? (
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
                <a className="link" onClick={() => void openInvoice(i.url!)}>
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
  )
}
