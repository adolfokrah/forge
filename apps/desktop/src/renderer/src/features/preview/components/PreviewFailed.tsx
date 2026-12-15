import type { UseMutationResult } from '@tanstack/react-query'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { usePreviewFix } from '../hooks/usePreviewFix'

/** The preview failed: what happened, and a way on (the AI fixes it, or try again). */
export function PreviewFailed({
  projectId,
  message,
  start
}: {
  projectId: string
  message: string
  start: UseMutationResult<unknown, Error, void>
}): React.JSX.Element {
  const { fix, canAsk } = usePreviewFix(projectId, message)
  return (
    <>
      <Icon name="warning" className="warn" size={24} />
      {message}
      <div className="preview-empty-actions">
        {canAsk && (
          <Button variant="primary" onClick={fix}>
            <Icon name="sparkle" size={14} /> Let Forge fix it
          </Button>
        )}
        <Button variant="secondary" disabled={start.isPending} onClick={() => start.mutate()}>
          <Icon name="refresh" size={14} /> Try again
        </Button>
      </div>
    </>
  )
}
