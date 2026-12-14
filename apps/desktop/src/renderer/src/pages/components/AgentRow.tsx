import type { AgentStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/Button'
import { Icon } from '@renderer/components/ui/Icon'
import { SetupProgressNote } from '@renderer/components/SetupProgressNote'
import { AccessActions } from '@renderer/features/agents/components/AccessActions'
import { AGENT_NAMES } from '@renderer/features/agents/agent-access-text'
import { useAgentAccess } from '@renderer/features/agents/hooks/useAgentAccess'
import { CheckStateIcon } from './CheckStateIcon'

/** One AI helper on the Welcome page: set it up, sign in, or see it's ready. */
export function AgentRow({
  agent,
  isDefault
}: {
  agent: AgentStatus
  isDefault: boolean
}): React.JSX.Element {
  const access = useAgentAccess(agent)
  const busy = access.installing || access.waiting

  let detail: string
  let action: React.JSX.Element = <span />
  if (!agent.installed) {
    detail = access.status
    action = (
      <Button variant="secondary" disabled={access.installing} onClick={access.setUp}>
        {access.installing ? <Icon name="loading" spin size={14} /> : null}
        {agent.id === 'antigravity' ? 'Check again' : 'Set up'}
      </Button>
    )
  } else if (access.needsSignIn) {
    detail = access.status
    action = <AccessActions agent={agent} access={access} />
  } else {
    detail = access.status
    if (isDefault) action = <span className="badge accent">Default</span>
  }

  const ok = access.ready
  return (
    <div className="check-item ai-row">
      <CheckStateIcon ok={ok} busy={busy} missing={!agent.installed && agent.id === 'claude'} />
      <div>
        <div className="name">{AGENT_NAMES[agent.id]}</div>
        <div className="detail">{detail}</div>
        <SetupProgressNote p={access.progress} />
      </div>
      {action}
    </div>
  )
}
