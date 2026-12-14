import { useState } from 'react'
import type { AgentStatus } from '@shared/models'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { useSetup } from '@renderer/stores/setup'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { AccessActions, RemoveKey } from '../AgentAccess'
import { AGENT_NAMES } from '../agent-access-text'
import { useAgentCard } from '../hooks/useAgentCard'

/** One AI helper: set it up, give it access, or check it again. */
export function AgentCard({
  agent,
  isDefault,
  checking,
  onCheck
}: {
  agent: AgentStatus
  isDefault: boolean
  checking: boolean
  onCheck: () => void
}): React.JSX.Element {
  const { progress, login, signingIn, installing, status, setUp } = useAgentCard(agent)
  const signOut = useSetup((s) => s.signOut)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)
  const signOutNow = async (): Promise<void> => {
    setSigningOut(true)
    setSignOutError(null)
    try {
      // Never leave the button spinning if the main process can't answer.
      const timeout = new Promise<string>((resolve) =>
        setTimeout(() => resolve('Sign-out timed out. Restart Forge and try again.'), 12_000)
      )
      setSignOutError(await Promise.race([signOut(agent.id), timeout]))
    } catch (e) {
      setSignOutError((e as Error).message)
    } finally {
      setSigningOut(false)
      onCheck()
    }
  }
  return (
    <div className="provider-card" style={{ marginBottom: 8 }}>
      <div className="pl">
        <BrandIcon family={agent.id === 'codex' ? 'gpt' : agent.id} size={22} />
      </div>
      <div>
        <div style={{ color: 'var(--fg-strong)' }}>
          {AGENT_NAMES[agent.id]}
          {isDefault && (
            <span className="badge accent" style={{ marginLeft: 6 }}>
              Default
            </span>
          )}
        </div>
        <div className="sub">
          {installing
            ? progress!.message
            : signingIn && agent.installed && agent.loggedIn === false
              ? login!.message
              : status}
        </div>
        {signOutError && <div className="sub bad">{signOutError}</div>}
      </div>
      {!agent.installed ? (
        <Button variant="secondary" disabled={installing} onClick={setUp}>
          {installing ? <Icon name="loading" spin size={14} /> : null}
          {agent.id === 'antigravity' ? 'Check again' : 'Set up'}
        </Button>
      ) : agent.loggedIn === false ? (
        <AccessActions agent={agent} waiting={login?.state === 'waiting'} />
      ) : (
        <div className="agent-actions">
          <RemoveKey agent={agent} />
          <Button variant="ghost" disabled={signingOut} onClick={() => void signOutNow()}>
            {signingOut ? <Icon name="loading" spin size={14} /> : null}
            Sign out
          </Button>
          <Button variant="secondary" disabled={checking} onClick={onCheck}>
            {checking ? <Icon name="loading" spin size={14} /> : null}
            Check again
          </Button>
        </div>
      )}
    </div>
  )
}
