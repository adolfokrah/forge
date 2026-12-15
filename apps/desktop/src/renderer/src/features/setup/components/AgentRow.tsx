import type { AgentStatus } from '@shared/models'
import { Badge } from '@renderer/components/ui/badge'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from '@renderer/components/ui/item'
import { AccessActions } from '@renderer/features/agents/components/AccessActions'
import { AgentSignInButton } from '@renderer/features/agents/components/AgentSignInButton'
import { AGENT_NAMES } from '@renderer/features/agents/agent-access-text'
import { cn } from '@renderer/lib/cn'
import { useSetupAgent } from '../hooks/useSetupAgent'
import { DETAIL, NAME, ROW, TILE } from '../lib/classes'
import { AGENT_TILE } from '../lib/tiles'
import { SetupProgressBar } from './SetupProgressBar'
import { StateDot } from './StateDot'

/** One AI helper on the Setup page: its tile, whether it's ready, and how to sign in. */
export function AgentRow({
  agent,
  isDefault
}: {
  agent: AgentStatus
  isDefault: boolean
}): React.JSX.Element {
  const { access, busy, signInOrSetUp } = useSetupAgent(agent)
  return (
    <Item className={ROW}>
      <StateDot state={busy ? 'busy' : access.ready ? 'ok' : 'missing'} />
      <ItemMedia className={cn(TILE, 'overflow-hidden')}>
        <img src={AGENT_TILE[agent.id]} alt="" className="size-8" />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-0">
        <ItemTitle className={NAME}>
          <span>{AGENT_NAMES[agent.id]}</span>
          {access.ready && isDefault && <Badge>Default</Badge>}
          {!access.ready && agent.id !== 'claude' && <Badge variant="outline">Optional</Badge>}
        </ItemTitle>
        <ItemDescription className={DETAIL}>{access.status}</ItemDescription>
        <SetupProgressBar p={access.progress} />
      </ItemContent>
      {!access.ready && (
        <ItemActions className="flex-wrap justify-end">
          {agent.installed ? (
            <AccessActions agent={agent} access={access} />
          ) : (
            <AgentSignInButton
              agent={agent.id}
              waiting={busy}
              disabled={access.installing}
              onSignIn={signInOrSetUp}
            />
          )}
        </ItemActions>
      )}
    </Item>
  )
}
