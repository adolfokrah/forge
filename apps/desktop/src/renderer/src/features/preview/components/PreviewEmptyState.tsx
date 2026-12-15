import type { UseMutationResult } from '@tanstack/react-query'
import type { PreviewStatus } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { RunApprovalCard } from '../RunApprovalCard'
import { PreviewFailed } from './PreviewFailed'

/** What shows while there is no running preview: approval, failure, Start, or loading. */
export function PreviewEmptyState({
  projectId,
  status,
  aiWorking,
  autoStartPreview,
  start
}: {
  projectId: string
  status: PreviewStatus | undefined
  aiWorking: boolean
  autoStartPreview: boolean
  start: UseMutationResult<unknown, Error, void>
}): React.JSX.Element {
  return (
    <div className="preview-empty">
      <div>
        {status?.state === 'failed' && status.approve && !aiWorking ? (
          <RunApprovalCard key={status.message} projectId={projectId} message={status.message} />
        ) : status?.state === 'failed' && aiWorking ? (
          <>
            <Icon name="loading" spin size={24} />
            Forge is getting this project ready…
          </>
        ) : status?.state === 'failed' ? (
          <PreviewFailed projectId={projectId} message={status.message} start={start} />
        ) : (status === undefined || status.state === 'stopped') &&
          !autoStartPreview &&
          !aiWorking ? (
          <>
            <Icon name="browser" size={24} />
            The preview starts when you’re ready.
            <Button
              disabled={start.isPending}
              onClick={() => start.mutate()}
              title="Start this project's preview (Settings > Projects)"
            >
              <Icon name="play" size={14} /> Start preview
            </Button>
          </>
        ) : (
          <>
            <Icon name="loading" spin size={24} />
            Getting the preview ready…
          </>
        )}
      </div>
    </div>
  )
}
