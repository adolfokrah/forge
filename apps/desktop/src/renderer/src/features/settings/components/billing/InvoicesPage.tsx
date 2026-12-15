import type { BillingUsage } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { SettingRow } from '../layout/SettingRow'
import { SettingsRows } from '../layout/SettingsRows'
import { InvoicesTable } from './InvoicesTable'

/** Billing › Invoices: each invoice with a link to view or pay it on Stripe, and managing billing. */
export function InvoicesPage({
  usage,
  openInvoice,
  onManage
}: {
  usage: BillingUsage
  openInvoice: (url: string) => void
  /** Stripe's billing page, for a paying customer (null otherwise). */
  onManage: (() => void) | null
}): React.JSX.Element {
  return (
    <>
      {usage.invoices.length ? (
        <InvoicesTable usage={usage} openInvoice={openInvoice} />
      ) : (
        <p className="text-[12.5px] text-text-faint">
          No invoices yet. They appear here after your first payment for Pro.
        </p>
      )}
      {onManage && (
        <SettingsRows className="mt-4">
          <SettingRow
            title="Card and billing email"
            description="Change them on Stripe’s billing page."
          >
            <Button variant="outline" size="sm" onClick={onManage}>
              Manage billing
            </Button>
          </SettingRow>
        </SettingsRows>
      )}
    </>
  )
}
