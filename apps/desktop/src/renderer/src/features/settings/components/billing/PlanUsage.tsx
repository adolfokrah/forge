import { Globe, LinkSimple as Link2 } from '@phosphor-icons/react'
import { Progress } from '@renderer/components/ui/progress'
import { cn } from '@renderer/lib/cn'
import { IconTile } from '../layout/IconTile'

/** What's used of the plan: sites and own domains, each as a bar against what's included. */
export function PlanUsage({
  sites,
  domains,
  note
}: {
  sites: { used: number; included: number }
  domains: { used: number; included: number }
  /** What extra sites cost, when there are some. */
  note?: string
}): React.JSX.Element {
  const rows = [
    { icon: Globe, label: 'Sites', ...sites },
    { icon: Link2, label: 'Own domains', ...domains }
  ]
  return (
    <ul className="mb-[14px] grid grid-cols-2 gap-2">
      {rows.map(({ icon, label, used, included }) => {
        const over = used > included
        return (
          <li
            key={label}
            className="flex gap-3 rounded-[12px] border border-line bg-ink-2 p-[14px]"
          >
            <IconTile icon={icon} />
            <span className="grid min-w-0 flex-1 gap-[6px]">
              <span className="flex items-baseline justify-between text-[13px]">
                <span className="text-text-muted">{label}</span>
                <span className="text-paper tabular-nums">
                  {used} <span className="text-text-faint">of {included}</span>
                </span>
              </span>
              <Progress
                aria-label={label}
                value={included ? Math.min(100, (used / included) * 100) : 0}
                className={cn(
                  'h-[5px] bg-ink-3',
                  over
                    ? '*:data-[slot=progress-indicator]:bg-[var(--git-modified-fg)]'
                    : '*:data-[slot=progress-indicator]:bg-brand'
                )}
              />
              {over && note && label === 'Sites' && (
                <span className="text-[12px] text-text-faint">{note}</span>
              )}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
