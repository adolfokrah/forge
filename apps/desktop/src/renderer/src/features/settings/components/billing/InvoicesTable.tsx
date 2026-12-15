import { ArrowUpRight } from 'lucide-react'
import type { BillingUsage } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { TableCell, TableRow } from '@renderer/components/ui/table'
import { cn } from '@renderer/lib/cn'
import { BODY_ROW, CELL, ROW_LINK } from '../../lib/classes'
import { INVOICE_STATUS, day, invoiceMoney } from '../../lib/billing-format'
import { SettingsTable } from '../layout/SettingsTable'
import { StatusDot } from '../layout/StatusDot'

/** The invoices, newest first. */
export function InvoicesTable({
  usage,
  openInvoice
}: {
  usage: BillingUsage
  openInvoice: (url: string) => void
}): React.JSX.Element {
  return (
    <SettingsTable
      head={['Invoice', 'Date', 'Amount', 'Status', '']}
      widths={['24%', '24%', '19%', '19%', '14%']}
    >
      {usage.invoices.map((i) => (
        <TableRow key={`${i.number}-${i.date}`} className={BODY_ROW}>
          <TableCell className={cn(CELL, 'font-mono text-[12.5px]')}>{i.number ?? '—'}</TableCell>
          <TableCell className={CELL}>{day(i.date)}</TableCell>
          <TableCell className={CELL}>{invoiceMoney(i.amount, i.currency)}</TableCell>
          <TableCell className={CELL}>
            <StatusDot tone={i.status === 'paid' ? 'ok' : i.status === 'open' ? 'warn' : 'off'}>
              {INVOICE_STATUS[i.status] ?? i.status}
            </StatusDot>
          </TableCell>
          <TableCell className={CELL}>
            {i.url && (
              <Button variant="ghost" className={ROW_LINK} onClick={() => openInvoice(i.url!)}>
                {i.status === 'open' ? (
                  'Pay'
                ) : (
                  <>
                    View <ArrowUpRight className="size-[14px]" strokeWidth={1.8} />
                  </>
                )}
              </Button>
            )}
          </TableCell>
        </TableRow>
      ))}
    </SettingsTable>
  )
}
