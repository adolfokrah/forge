import { Check, X } from 'lucide-react'
import { Card } from '@renderer/components/ui/card'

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
      <h3 className="mb-2 text-[14px] font-medium text-paper">{title}</h3>
      <ul>
        {items.map((it) => (
          <li key={it} className="flex gap-[7px] py-[5px] leading-[1.6]">
            <Mark
              aria-hidden
              strokeWidth={2.2}
              className={`mt-[5px] size-[11px] shrink-0 ${sent ? 'text-brand' : 'text-text-faint'}`}
            />
            {it}
          </li>
        ))}
      </ul>
    </Card>
  )
}
