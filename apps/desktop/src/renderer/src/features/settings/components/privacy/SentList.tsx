import { Check, ShieldCheck, ShieldSlash as ShieldOff, X } from '@phosphor-icons/react'
import { Card } from '@renderer/components/ui/card'
import { cn } from '@renderer/lib/cn'
import { IconTile } from '../layout/IconTile'

/** A list of what the usage note sends (ticks) or never sends (crosses). */
export function SentList({
  title,
  items,
  sent
}: {
  title: string
  items: string[]
  sent: boolean
}): React.JSX.Element {
  const Mark = sent ? Check : X
  return (
    <Card className="gap-0 rounded-[12px] border-line bg-ink-2 px-4 py-[14px] text-[13.5px] text-text-muted shadow-none">
      <h3 className="mb-3 flex items-center gap-[10px] text-[14px] font-medium text-paper">
        <IconTile icon={sent ? ShieldCheck : ShieldOff} />
        {title}
      </h3>
      <ul>
        {items.map((it) => (
          <li key={it} className="flex gap-[7px] py-[5px] leading-[1.6]">
            <span
              aria-hidden
              className={cn(
                'mt-[3px] grid size-[17px] shrink-0 place-items-center rounded-full',
                sent ? 'bg-brand text-on-brand' : 'bg-ink-3 text-text-faint'
              )}
            >
              <Mark weight="bold" className="size-[10px]" />
            </span>
            {it}
          </li>
        ))}
      </ul>
    </Card>
  )
}
