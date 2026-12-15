import type { BillingUsage } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { money } from '../lib/usage-format'
import { useSpendingLimit } from '../hooks/useSpendingLimit'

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
    <section>
      <h3 className="usage-h">Spending limit</h3>
      <div className="usage-limit">
        <p className="muted">
          {usage.cap === null
            ? 'No limit: extra usage is always billed. Set one to never pay more than you choose on top of your plan.'
            : `You pay at most ${money(usage.cap)} a month on top of your plan. If extra usage reaches it, sites with server code pause until the 1st.`}
        </p>
        <div className="usage-limit-row">
          <span className="muted">$</span>
          <input
            className="input"
            inputMode="decimal"
            placeholder="20"
            value={dollars}
            disabled={busy}
            aria-label="Monthly limit on extra charges, in dollars"
            onChange={(e) => setDollars(e.target.value.replace(/[^0-9.]/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && valid && void save(Math.round(value * 100))}
          />
          <span className="muted">extra per month</span>
          <Button disabled={busy || !valid} onClick={() => void save(Math.round(value * 100))}>
            {usage.cap === null ? 'Set limit' : 'Update'}
          </Button>
          {usage.cap !== null && (
            <Button variant="secondary" disabled={busy} onClick={() => void save(null)}>
              Remove limit
            </Button>
          )}
        </div>
        {error && <div className="msg-error">{error}</div>}
      </div>
    </section>
  )
}
