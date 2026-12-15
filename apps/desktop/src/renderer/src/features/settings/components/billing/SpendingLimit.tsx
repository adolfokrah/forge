import type { BillingUsage } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { money } from '../../lib/usage-format'
import { useSpendingLimit } from '../../hooks/useSpendingLimit'
import { UsageSection } from './UsageSection'

/** Pro: the most extra the person is willing to pay a month; sites pause when it's reached. */
export function SpendingLimit({
  usage,
  onChanged
}: {
  usage: BillingUsage
  onChanged: () => void
}): React.JSX.Element {
  const { dollars, setDollars, busy, error, save, value, valid } = useSpendingLimit(
    usage,
    onChanged
  )
  return (
    <UsageSection title="Spending limit">
      <div className="rounded-[12px] border border-line bg-ink-2 p-[14px]">
        <p className="mb-3 text-[12.5px] leading-[1.6] text-text-muted">
          {usage.cap === null
            ? 'No limit: extra usage is always billed. Set one to never pay more than you choose on top of your plan.'
            : `You pay at most ${money(usage.cap)} a month on top of your plan. If extra usage reaches it, sites with server code pause until the 1st.`}
        </p>
        <div className="flex items-center gap-2 text-[12px] text-text-faint">
          <span>$</span>
          <Input
            className="h-8 w-[90px] rounded-[8px] border-line bg-ink px-[10px] text-[13px] text-paper shadow-none md:text-[13px] dark:bg-ink"
            inputMode="decimal"
            placeholder="20"
            value={dollars}
            disabled={busy}
            aria-label="Monthly limit on extra charges, in dollars"
            onChange={(e) => setDollars(e.target.value.replace(/[^0-9.]/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && valid && void save(Math.round(value * 100))}
          />
          <span>extra per month</span>
          <Button
            size="sm"
            className="px-[14px] text-[13px] font-medium"
            disabled={busy || !valid}
            onClick={() => void save(Math.round(value * 100))}
          >
            {usage.cap === null ? 'Set limit' : 'Update'}
          </Button>
          {usage.cap !== null && (
            <Button variant="outline" size="sm" disabled={busy} onClick={() => void save(null)}>
              Remove limit
            </Button>
          )}
        </div>
        {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}
      </div>
    </UsageSection>
  )
}
