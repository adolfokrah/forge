import type { PlanOffer } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { money } from '../lib/billing-format'

/** One plan to compare: its price, what it offers, and choosing or managing it. */
export function PlanCard({
  p,
  current,
  opening,
  stripe
}: {
  p: PlanOffer
  current: 'free' | 'pro' | null
  opening: boolean
  stripe: (kind: 'upgrade' | 'manage') => Promise<void>
}): React.JSX.Element {
  const mine = current === p.id
  return (
    <section className={cn('plan-card', p.id === 'pro' && 'featured', mine && 'mine')}>
      <header>
        <h3>{p.name}</h3>
        {mine && <span className="plan-tag">Your plan</span>}
      </header>
      <div className="plan-price">
        {p.amount ? (
          <>
            <b>{money(p.amount, p.currency)}</b>
            <span className="muted"> / month</span>
          </>
        ) : (
          <b>Free</b>
        )}
      </div>
      <ul>
        {p.features.map((f) => (
          <li key={f}>
            <Icon name="check" size={14} />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <div className="plan-action">
        {p.id === 'pro' ? (
          mine ? (
            <Button variant="secondary" disabled={opening} onClick={() => void stripe('manage')}>
              <Icon name="credit-card" size={14} /> Manage billing
            </Button>
          ) : (
            <Button disabled={opening} onClick={() => void stripe('upgrade')}>
              <Icon name={opening ? 'loading' : 'star-full'} spin={opening} size={14} /> Choose Pro
            </Button>
          )
        ) : (
          mine && <span className="muted">You&apos;re on this plan.</span>
        )}
      </div>
    </section>
  )
}
