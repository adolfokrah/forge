import type { AgentUsage } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { whenText } from '@renderer/lib/format'

function money(amount: { amount: string; currency: string }): string {
  const n = Number(amount.amount)
  if (!Number.isFinite(n)) return `${amount.currency} ${amount.amount}`
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: amount.currency.toUpperCase()
    }).format(n)
  } catch {
    return `${amount.currency} ${amount.amount}`
  }
}

/** One bar per plan window, e.g. "5-hour limit 33% · resets 4:00 PM". */
export function UsageBars({ usage }: { usage: AgentUsage | undefined }): React.JSX.Element {
  if (!usage?.windows.length && !usage?.balance)
    return (
      <small className="muted usage-unknown">Shows after your next message with this AI.</small>
    )
  return (
    <div className="usage-bars">
      {usage.windows.map((w) => (
        <div key={w.label} className="usage-row">
          <div className="usage-head">
            <span>{w.label}</span>
            <span
              className={cn(w.usedPercent >= 90 ? 'bad' : w.usedPercent >= 75 ? 'warn' : 'muted')}
            >
              {w.usedPercent}% used
            </span>
          </div>
          <div
            className="usage-track"
            role="meter"
            aria-valuenow={w.usedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={w.label}
          >
            <div
              className={cn(
                'usage-fill',
                w.usedPercent >= 90 ? 'high' : w.usedPercent >= 75 ? 'mid' : ''
              )}
              style={{ width: `${w.usedPercent}%` }}
            />
          </div>
          {w.resetsAt && <small className="muted">Resets {whenText(w.resetsAt)}</small>}
        </div>
      ))}
      {usage.balance && (
        <div className="usage-row">
          <div className="usage-head">
            <span>Balance</span>
            <span className={cn(Number(usage.balance.amount) <= 0 ? 'bad' : 'muted')}>
              {money(usage.balance)}
            </span>
          </div>
        </div>
      )}
      {usage.spent && (
        <div className="usage-row">
          <div className="usage-head">
            <span>Spent</span>
            <span className="muted">{money(usage.spent)}</span>
          </div>
        </div>
      )}
    </div>
  )
}
