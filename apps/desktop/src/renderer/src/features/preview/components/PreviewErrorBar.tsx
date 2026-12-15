import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { usePreviewErrorBar } from '../hooks/usePreviewErrorBar'
import { BAR_BUTTON, PROBLEM_BAR } from '../lib/problem-classes'

/**
 * Above the preview while the site shows an error (frames preview-problems: .ebar): what's
 * wrong, its details in the logs, and the AI fixes it.
 */
export function PreviewErrorBar({
  projectId,
  message,
  logs
}: {
  projectId: string
  message: string
  logs: () => string
}): React.JSX.Element {
  const { canAsk, fix, showDetails } = usePreviewErrorBar(projectId, message, logs)
  return (
    <div role="alert" className={PROBLEM_BAR}>
      <span className="size-[7px] flex-none rounded-full bg-text-muted" />
      <div className="min-w-0 flex-1 truncate">
        <b>Error on this page</b> · {message}
      </div>
      <Button
        variant="ghost"
        size="sm"
        className={cn(BAR_BUTTON, 'text-text-muted')}
        onClick={showDetails}
      >
        Details
      </Button>
      {canAsk && (
        <Button variant="outline" size="sm" className={BAR_BUTTON} onClick={fix}>
          Ask the AI to fix
        </Button>
      )}
    </div>
  )
}
