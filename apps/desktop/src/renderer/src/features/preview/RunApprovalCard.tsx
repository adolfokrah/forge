import { useEffect, useState } from 'react'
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
  const [approval, setApproval] = useState<RunApproval | null | undefined>(undefined)
  const [later, setLater] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    void window.forge.projects.runApproval(projectId).then((res) => {
      if (live) setApproval(res.success ? res.data : null)
    })
    return () => {
      live = false
    }
  }, [projectId])

  const allow = async (): Promise<void> => {
    if (!approval) return
    setSending(true)
    const res = await window.forge.projects.approveRun(projectId, approval.fingerprint)
    setSending(false)
    if (!res.success) {
      setError(res.error.message)
      const fresh = await window.forge.projects.runApproval(projectId)
      setApproval(fresh.success ? fresh.data : null)
    }
  }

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
