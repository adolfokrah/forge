import type { SetupProgress } from '@shared/models'
import { Progress } from '@renderer/components/ui/progress'

/** An install or sign-in under way: its message and percent over a thin bar, or why it failed. */
export function SetupProgressBar({
  p
}: {
  p: SetupProgress | undefined
}): React.JSX.Element | null {
  if (!p || p.state === 'done') return null
  if (p.state === 'failed')
    return <small className="mt-1 block text-[13px] text-destructive">{p.message}</small>
  return (
    <div className="mt-[7px] max-w-[320px]">
      <div className="mb-[5px] flex justify-between gap-3 text-[12px] text-text-muted">
        <span className="truncate" title={p.message}>
          {p.message}
        </span>
        {p.percent !== null && <span>{p.percent}%</span>}
      </div>
      {p.state === 'running' && (
        <Progress
          value={p.percent ?? 0}
          className="h-1 rounded-[2px] bg-ink-3 *:data-[slot=progress-indicator]:bg-paper"
        />
      )}
    </div>
  )
}
