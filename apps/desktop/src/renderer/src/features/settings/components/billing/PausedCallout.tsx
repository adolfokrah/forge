import type { BillingUsage } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { day } from '../../lib/usage-format'
import { BillingCallout } from './BillingCallout'

/** Sites paused for the rest of the month: why, and how to bring them back. */
export function PausedCallout({
  usage,
  onUpgrade
}: {
  usage: BillingUsage
  onUpgrade: () => void
}): React.JSX.Element | null {
  if (!usage.paused.length) return null
  const many = usage.paused.length > 1
  return (
    <div className="mb-[14px]">
      <BillingCallout>
        <b className="font-medium text-paper">{usage.paused.join(', ')}</b> {many ? 'are' : 'is'}{' '}
        paused until {day(usage.period.end)}. Visitors see a “taking a short break” page.{' '}
        {usage.pauseReason === 'cap' ? (
          'Extra usage reached your spending limit. Raise or remove it below to bring them back now.'
        ) : (
          <>
            Your sites used this month’s free server allowance. Upgrade to Pro to bring{' '}
            {many ? 'them' : 'it'} back now.
            <Button size="sm" className="mt-2 flex" onClick={onUpgrade}>
              Upgrade to Pro
            </Button>
          </>
        )}
      </BillingCallout>
    </div>
  )
}
