import type { UseMutationResult } from '@tanstack/react-query'
import type { PreviewStatus } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { RunApprovalCard } from '../RunApprovalCard'
import { WELL_STATE } from '../lib/problem-classes'
import { PreviewFailed } from './PreviewFailed'
import { PreviewNote } from './PreviewNote'

/** What the preview's well shows while there is no running preview: approval, failure, Start, or loading. */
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
  if (status?.state === 'failed' && status.approve && !aiWorking)
    return <RunApprovalCard key={status.message} projectId={projectId} message={status.message} />
  return (
    <div className={WELL_STATE}>
      {status?.state === 'failed' && aiWorking ? (
        <PreviewNote icon={<Spinner />} text="Forge is getting this project ready…" />
      ) : status?.state === 'failed' ? (
        <PreviewFailed projectId={projectId} message={status.message} start={start} />
      ) : (status === undefined || status.state === 'stopped') &&
        !autoStartPreview &&
        !aiWorking ? (
        <PreviewNote icon={<Icon name="browser" />} text="The preview starts when you’re ready.">
          <Button
            size="sm"
            className="h-[34px] font-medium"
            disabled={start.isPending}
            onClick={() => start.mutate()}
            title="Start this project's preview (Settings > Projects)"
          >
            <Icon name="play" className="size-[14px]" /> Start preview
          </Button>
        </PreviewNote>
      ) : (
        <PreviewNote icon={<Spinner />} text="Getting the preview ready…" />
      )}
    </div>
  )
}
