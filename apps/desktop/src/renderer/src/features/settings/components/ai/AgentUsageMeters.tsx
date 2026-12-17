import type { AgentUsage } from '@shared/models'
import { Progress } from '@renderer/components/ui/progress'
import { usageCells } from '@renderer/features/accounts/lib/usage-cells'
import { whenText } from '@renderer/lib/format'
import { cn } from '@renderer/lib/cn'

/** How much of an AI's plan is used: a bar per plan window (5-hour, weekly…), then money left or spent. */
export function AgentUsageMeters({ usage }: { usage: AgentUsage | undefined }): React.JSX.Element {
  const cells = usageCells(usage)
  if (!cells.length)
    return (
      <p className="text-[12.5px] text-text-faint">
        How much of your plan is used shows after your next message with this AI.
      </p>
    )
  return (
    <ul className="grid w-full grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-6 gap-y-[10px]">
      {cells.map((c) => (
        <li key={c.label} className="grid gap-[5px]">
          <span className="flex items-baseline justify-between gap-2 text-[12.5px]">
            <span className="text-text-muted">{c.label}</span>
            <span
              className={cn(
                'tabular-nums',
                c.level === 'hi'
                  ? 'text-destructive'
                  : c.level === 'mid'
                    ? 'text-[var(--git-modified-fg)]'
                    : 'text-paper'
              )}
            >
              {c.value}
            </span>
          </span>
          {c.percent !== null && (
            <Progress
              aria-label={c.label}
              value={c.percent}
              className={cn(
                'h-[5px] bg-ink-3 *:data-[slot=progress-indicator]:rounded-full',
                c.level === 'hi'
                  ? '*:data-[slot=progress-indicator]:bg-destructive'
                  : c.level === 'mid'
                    ? '*:data-[slot=progress-indicator]:bg-[var(--git-modified-fg)]'
                    : '*:data-[slot=progress-indicator]:bg-brand'
              )}
            />
          )}
          {c.resetsAt && (
            <span className="text-[11.5px] text-text-faint">Resets {whenText(c.resetsAt)}</span>
          )}
        </li>
      ))}
    </ul>
  )
}
