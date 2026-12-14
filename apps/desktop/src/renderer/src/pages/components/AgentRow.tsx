import type { AgentStatus } from '@shared/models'
import { detectAgents } from '@renderer/queries/agents'
import { Button } from '@renderer/components/ui/Button'
import { AccessActions } from '@renderer/features/settings/AgentAccess'
import { needsAccessText, readyText } from '@renderer/features/settings/agent-access-text'
import { useInstallProgress } from '../hooks/useInstallProgress'
import { AGENT_COPY } from '../lib/onboarding'
import { CheckStateIcon } from './CheckStateIcon'
import { SetupProgressNote } from './SetupProgressNote'

/** One AI (Claude or ChatGPT) on the Welcome page: set it up, sign in, or see it's ready. */
export function AgentRow({
  agent,
  isDefault
}: {
  agent: AgentStatus
  isDefault: boolean
}): React.JSX.Element {
  const { progress, install } = useInstallProgress()
  const copy = AGENT_COPY[agent.id]
  const installing = progress[agent.id]
  const loginKey =
    agent.id === 'claude' ? 'claude-login' : agent.id === 'codex' ? 'codex-login' : null
  const login = loginKey ? progress[loginKey] : undefined
  const busy = installing?.state === 'running' || login?.state === 'waiting'

  let detail: string
  let action: React.JSX.Element = <span />
  if (!agent.installed) {
    detail = copy.missing
    action =
      agent.id === 'antigravity' ? (
        <Button variant="secondary" disabled={busy} onClick={() => void detectAgents()}>
          Check again
        </Button>
      ) : (
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => void install(agent.id as 'claude' | 'codex' | 'deepseek')}
        >
          Set up
        </Button>
      )
  } else if (agent.loggedIn === false) {
    detail = needsAccessText(agent.id)
    action = (
      <AccessActions
        agent={agent}
        disabled={installing?.state === 'running'}
        waiting={login?.state === 'waiting'}
      />
    )
  } else {
    detail = readyText(agent)
    if (isDefault) action = <span className="badge accent">Default</span>
  }

  const ok = agent.installed && agent.loggedIn !== false
  return (
    <div className="check-item ai-row">
      <CheckStateIcon ok={ok} busy={busy} missing={!agent.installed && agent.id === 'claude'} />
      <div>
        <div className="name">{copy.name}</div>
        <div className="detail">{detail}</div>
        <SetupProgressNote p={login ?? installing} />
      </div>
      {action}
    </div>
  )
}
