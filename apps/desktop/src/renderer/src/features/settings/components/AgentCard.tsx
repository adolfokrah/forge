import { useState } from 'react'
import type { AgentStatus } from '@shared/models'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { SetupProgressNote } from '@renderer/components/SetupProgressNote'
import { useSetup } from '@renderer/stores/setup'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { AccessActions } from '@renderer/features/agents/components/AccessActions'
import { AGENT_NAMES } from '@renderer/features/agents/agent-access-text'
import { useAgentAccess } from '@renderer/features/agents/hooks/useAgentAccess'
import { RemoveKey } from './RemoveKey'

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
  const access = useAgentAccess(agent)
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
        <div className="sub">{access.status}</div>
        {signOutError && <div className="sub bad">{signOutError}</div>}
        <SetupProgressNote p={access.progress} />
      </div>
      {!agent.installed ? (
        <Button variant="secondary" disabled={access.installing} onClick={access.setUp}>
          {access.installing ? <Icon name="loading" spin size={14} /> : null}
          {agent.id === 'antigravity' ? 'Check again' : 'Set up'}
        </Button>
      ) : access.needsSignIn ? (
        <AccessActions agent={agent} access={access} />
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
