import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { queryClient, unwrap } from '@renderer/lib/query'
import type { RunApproval } from '@shared/models'
import { Button } from '@renderer/components/ui/Button'
import { Icon } from '@renderer/components/ui/Icon'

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
  // What would run, read fresh each time (it must match what's on disk right now).
  const key = ['projects', projectId, 'run-approval']
  const query = useQuery({
    queryKey: key,
    queryFn: () => unwrap(window.forge.projects.runApproval(projectId)),
    staleTime: 0,
    gcTime: 0
  })
  const approval: RunApproval | null | undefined = query.data
  // Nothing to approve any more (or reading it failed): try starting, which checks again.
  const retry = useMutation({
    mutationFn: () => unwrap(window.forge.preview.start(projectId)),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: key })
  })
  const [later, setLater] = useState(false)
  const approve = useMutation({
    mutationFn: (fingerprint: string) =>
      unwrap(window.forge.projects.approveRun(projectId, fingerprint)),
    // Refused (the files changed since the card showed): show what's there now.
    onError: () => void queryClient.invalidateQueries({ queryKey: key })
  })
  const sending = approve.isPending
  const error = approve.error?.message ?? null

  const allow = async (): Promise<void> => {
    if (!approval) return
    await approve.mutateAsync(approval.fingerprint).catch(() => undefined)
  }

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

  const lines = [
    ...(approval.install ? [`Install: ${approval.install}`] : []),
    ...(approval.start ? [`Start: ${approval.start}`] : []),
    ...Object.entries(approval.scripts).map(([name, command]) => `Script "${name}": ${command}`)
  ]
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
