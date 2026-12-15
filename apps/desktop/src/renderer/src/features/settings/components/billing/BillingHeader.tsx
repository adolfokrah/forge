import type { BillingUsage } from '@shared/models'
import type { BillingTab } from '@renderer/stores/ui'
import { day } from '../../lib/usage-format'
import { PageHeader } from '../layout/PageHeader'

/** A Billing page's title and line: the Usage one says which days it covers. */
export function BillingHeader({
  tab,
  usage
}: {
  tab: BillingTab
  usage: BillingUsage | null
}): React.JSX.Element {
  if (tab === 'plan')
    return (
      <PageHeader title="Plan">
        Hosting for your published sites. The AI always uses your own plan, never Forge’s.
      </PageHeader>
    )
  if (tab === 'invoices')
    return (
      <PageHeader title="Invoices">Every payment for Forge hosting, ready to download.</PageHeader>
    )
  return (
    <PageHeader title="Usage">
      {usage
        ? `${day(usage.period.start)} to today. Starts again on ${day(usage.period.end)}. `
        : ''}
      Only visits that run your sites’ server code count (forms, sign-in, data); plain pages and
      images are always free.
    </PageHeader>
  )
}
