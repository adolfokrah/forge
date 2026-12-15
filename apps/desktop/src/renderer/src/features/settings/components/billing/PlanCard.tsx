import { Check, Sparkles, Zap } from 'lucide-react'
import { Badge } from '@renderer/components/ui/badge'
import type { PlanOffer } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Card } from '@renderer/components/ui/card'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { money } from '../../lib/billing-format'
import { IconTile } from '../layout/IconTile'

/** One plan to compare: its price, choosing or managing it, and what it offers. */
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
    <Card
      className={cn(
        'gap-0 rounded-[14px] border-line bg-ink-2 p-5 shadow-none',
        p.id === 'pro' &&
          'bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--brand)_16%,transparent),transparent_60%)]',
        mine && 'border-[color-mix(in_srgb,var(--paper)_35%,transparent)]'
      )}
    >
      <div className="flex items-center gap-[10px]">
        <IconTile icon={p.id === 'pro' ? Sparkles : Zap} />
        <h3 className="text-[15px] leading-[1.6] font-medium text-paper">{p.name}</h3>
        {mine && (
          <Badge className="ml-auto h-[18px] rounded-full border-0 bg-paper px-[7px] text-[11px] font-medium text-ink">
            Current plan
          </Badge>
        )}
      </div>
      <div className="mt-[6px] mb-[14px] text-[36px] leading-[1.6] font-normal tracking-[-0.03em] text-paper">
        {money(p.amount, p.currency)}
        <span className="text-[14px] tracking-normal text-text-faint"> / month</span>
      </div>
      {mine && p.id !== 'pro' ? (
        <div className="grid h-[34px] place-items-center rounded-[8px] border border-line text-[13.5px] text-text-muted">
          You’re on this plan.
        </div>
      ) : p.id === 'pro' && mine ? (
        <Button
          variant="outline"
          className="h-[34px] w-full text-[13.5px]"
          disabled={opening}
          onClick={() => void stripe('manage')}
        >
          Manage billing
        </Button>
      ) : p.id === 'pro' ? (
        <Button
          className="h-[34px] w-full text-[14px] font-medium"
          disabled={opening}
          onClick={() => void stripe('upgrade')}
        >
          {opening && <Spinner className="size-3.5" />}
          Upgrade to Pro
        </Button>
      ) : null}
      <ul className="mt-4 grid gap-2 text-[13.5px] leading-[1.6] text-text-muted">
        {p.features.map((f) => (
          <li key={f} className="flex gap-[7px]">
            <Check
              aria-hidden
              strokeWidth={2.2}
              className="mt-[5px] size-[11px] shrink-0 text-brand"
            />
            {f}
          </li>
        ))}
      </ul>
    </Card>
  )
}
