import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { useRunApproval } from './hooks/useRunApproval'
import { approvalLines } from './lib/preview-text'
import { BAR_BUTTON, PROBLEM_BAR, WELL_STATE } from './lib/problem-classes'
import { PreviewNote } from './components/PreviewNote'

/**
 * Asks before the preview runs something the person hasn't allowed yet: a start file
 * that came with the project or a pull, or scripts and config files the AI changed in
 * "Always ask" mode. Allow approves exactly what's shown; anything newer asks again.
 * Keyed by its message, so a new reason to ask starts a fresh card. Shown as a bar at the
 * top of the preview's well (frames preview-problems: .ebar).
 */
export function RunApprovalCard({
  projectId,
  message
}: {
  projectId: string
  message: string
}): React.JSX.Element {
  const { query, approval, retry, later, setLater, sending, error, allow } =
    useRunApproval(projectId)

  if ((query.isSuccess && !approval) || query.isError)
    return (
      <div className={WELL_STATE}>
        <PreviewNote
          icon={<Icon name="warning" />}
          text={
            <>
              {message}
              {query.error && <span className="block text-paper">{query.error.message}</span>}
            </>
          }
        >
          <Button
            variant="outline"
            size="sm"
            className="h-[34px]"
            disabled={retry.isPending}
            onClick={() => retry.mutate()}
          >
            Check again
          </Button>
        </PreviewNote>
      </div>
    )

  if (!approval || later)
    return (
      <div className={WELL_STATE}>
        <PreviewNote icon={<Icon name="warning" />} text={message}>
          {approval && later && (
            <Button
              variant="outline"
              size="sm"
              className="h-[34px]"
              onClick={() => setLater(false)}
            >
              Check it now
            </Button>
          )}
        </PreviewNote>
      </div>
    )

  const lines = [
    ...(approval.files.length ? [`Changed by the AI: ${approval.files.join(', ')}`] : []),
    ...approvalLines(approval)
  ]
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-auto pt-[10px]">
      <div role="alert" className={cn(PROBLEM_BAR, 'mx-[10px] items-start')}>
        <Icon name="shield" className="mt-[2px] size-[15px] flex-none text-paper" />
        <div className="min-w-0 flex-1">
          <b>{message}</b>
          {lines.map((l) => (
            <div key={l} className="mt-1 font-mono text-[11.5px] break-words text-text-muted">
              {l}
            </div>
          ))}
          {error && <div className="mt-1 text-paper">{error}</div>}
        </div>
        <Button
          variant="outline"
          size="sm"
          className={BAR_BUTTON}
          disabled={sending}
          onClick={() => setLater(true)}
        >
          Not now
        </Button>
        <Button
          size="sm"
          className={cn(BAR_BUTTON, 'font-medium')}
          disabled={sending}
          onClick={() => void allow()}
        >
          Allow and start
        </Button>
      </div>
    </div>
  )
}
