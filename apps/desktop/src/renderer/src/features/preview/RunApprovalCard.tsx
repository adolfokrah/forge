import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'
import { approvalLines } from './lib/preview-text'
import { useRunApproval } from './hooks/useRunApproval'

/**
 * Asks before the preview runs something the person hasn't allowed yet: a start file
 * that came with the project or a pull, or scripts and config files the AI changed in
 * "Always ask" mode. Allow approves exactly what's shown; anything newer asks again.
 * Keyed by its message, so a new reason to ask starts a fresh card.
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
      <>
        <Icon name="warning" className="warn" size={24} />
        {message}
        {query.error && <span className="warn">{query.error.message}</span>}
        <Button variant="secondary" disabled={retry.isPending} onClick={() => retry.mutate()}>
          <Icon name="refresh" size={14} /> Check again
        </Button>
      </>
    )

  if (!approval || later)
    return (
      <>
        <Icon name="warning" className="warn" size={24} />
        {message}
        {approval && later && (
          <Button variant="secondary" onClick={() => setLater(false)}>
            Check it now
          </Button>
        )}
      </>
    )

  const lines = approvalLines(approval)
  return (
    <div className="run-approval">
      <div className="ask-text">{message}</div>
      {approval.files.length > 0 && (
        <pre className="code-peek ask-detail">
          {'Changed by the AI:\n' + approval.files.join('\n')}
        </pre>
      )}
      {lines.length > 0 && <pre className="code-peek ask-detail">{lines.join('\n')}</pre>}
      {error && <div className="ask-text warn">{error}</div>}
      <div className="ask-actions">
        <Button variant="secondary" disabled={sending} onClick={() => setLater(true)}>
          Not now
        </Button>
        <Button disabled={sending} onClick={() => void allow()}>
          Allow and start
        </Button>
      </div>
    </div>
  )
}
