import type { UsageBill } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { ITEMS, money, short } from '../../lib/usage-format'
import { BillRow } from './BillRow'
import { UsageSection } from './UsageSection'

/** Plan price plus the extra, as rows over a big total (like a receipt). */
export function Bill({
  title,
  bill,
  base,
  plan,
  totalLabel,
  extraSites
}: {
  title: string
  bill: UsageBill
  base: number
  plan: 'free' | 'pro'
  totalLabel: string
  /** Pro's additional sites this month (by the month's peak), when there are any. */
  extraSites?: { peak: number; billable: number; cents: number }
}): React.JSX.Element {
  const sitesCents = extraSites?.billable ? extraSites.cents : 0
  return (
    <UsageSection title={title}>
      <div className="mt-0 overflow-hidden rounded-[12px] border border-line bg-ink-2">
        <BillRow label={plan === 'pro' ? 'Pro plan' : 'Free plan'} amount={money(base)} />
        {ITEMS.map((it) => {
          const l = bill[it.key]
          return (
            <BillRow
              key={it.key}
              label={it.label}
              note={`${short(l.used)}${it.unit} of ${short(l.included)}${it.unit} included${l.extra > 0 && plan === 'pro' ? `, ${short(l.extra)}${it.unit} extra` : ''}`}
              amount={money(l.cents)}
              over={l.cents > 0}
            />
          )
        })}
        {extraSites && extraSites.billable > 0 && (
          <BillRow
            label="Additional sites"
            note={`${extraSites.billable} × ${money(extraSites.cents / extraSites.billable)}/month (most live this month: ${extraSites.peak})`}
            amount={money(extraSites.cents)}
          />
        )}
        <div className="flex items-baseline justify-between border-t border-line bg-ink p-[14px]">
          <span className="text-[13.5px] text-text-muted">{totalLabel}</span>
          <b className={cn('text-[26px] leading-[1.6] font-normal tracking-[-0.02em] text-paper')}>
            {money(base + bill.cents + sitesCents)}
          </b>
        </div>
      </div>
    </UsageSection>
  )
}
