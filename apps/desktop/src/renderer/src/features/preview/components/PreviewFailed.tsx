import type { UseMutationResult } from '@tanstack/react-query'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { usePreviewFix } from '../hooks/usePreviewFix'
import { STATE_TILE } from '../lib/problem-classes'

/** The preview failed (frames preview-problems: .pf): what happened, its last output, fix or retry. */
export function PreviewFailed({
  projectId,
  message,
  start
}: {
  projectId: string
  message: string
  start: UseMutationResult<unknown, Error, void>
}): React.JSX.Element {
  const { fix, canAsk, tail } = usePreviewFix(projectId, message)
  return (
    <div className="max-w-[420px] text-center">
      <div className={STATE_TILE}>
        <span className="text-[20px]">!</span>
      </div>
      <h3 className="text-[20px] font-normal tracking-[-0.02em] text-paper">The preview stopped</h3>
      <p className="mt-[6px] mb-[14px] text-[13px] leading-[1.55] text-text-muted">{message}</p>
      {tail.length > 0 && (
        <pre className="mb-[14px] overflow-hidden rounded-[10px] border border-line bg-ink-2 px-3 py-[10px] text-left font-mono text-[11.5px] leading-[1.6] whitespace-pre-wrap text-text-muted">
          {tail.join('\n')}
        </pre>
      )}
      <div className="flex justify-center gap-2">
        {canAsk && (
          <Button size="sm" className="h-[34px] font-medium" onClick={fix}>
            <Icon name="sparkle" className="size-[14px]" /> Let Forge fix it
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          className="h-[34px]"
          disabled={start.isPending}
          onClick={() => start.mutate()}
        >
          Try again
        </Button>
      </div>
    </div>
  )
}
