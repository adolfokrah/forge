import type { UseMutationResult } from '@tanstack/react-query'
import type { PreviewStatus } from '@shared/models'
import { RunApprovalCard } from '../RunApprovalCard'
import { WELL_STATE } from '../lib/problem-classes'
import { PreviewFailed } from './PreviewFailed'

/** What the app's tab shows instead of its page: Forge asking to run the project, or why its start failed. */
export function PreviewEmptyState({
  projectId,
  status,
  start
}: {
  projectId: string
  status: PreviewStatus | undefined
  start: UseMutationResult<unknown, Error, void>
}): React.JSX.Element | null {
  if (status?.state !== 'failed') return null
  if (status.approve)
    return <RunApprovalCard key={status.message} projectId={projectId} message={status.message} />
  return (
    <div className={WELL_STATE}>
      <PreviewFailed projectId={projectId} message={status.message} start={start} />
    </div>
  )
}
