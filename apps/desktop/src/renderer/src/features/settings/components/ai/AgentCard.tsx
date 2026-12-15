import type { AgentStatus } from '@shared/models'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from '@renderer/components/ui/item'
import { AccessActions } from '@renderer/features/agents/components/AccessActions'
import { AGENT_NAMES } from '@renderer/features/agents/agent-access-text'
import { useAgentAccess } from '@renderer/features/agents/hooks/useAgentAccess'
import { SetupProgressBar } from '@renderer/features/setup/components/SetupProgressBar'
import { AGENT_TILE } from '@renderer/features/setup/lib/tiles'
import { cn } from '@renderer/lib/cn'
import { agentCardLine } from '../../lib/agent-card'
import { useAgentSignOut } from '../../hooks/useAgentSignOut'
import { AgentInstallButton } from './AgentInstallButton'
import { AgentReadyActions } from './AgentReadyActions'

/** One AI helper as a card: install it, give it access, or (when ready) sign it out. */
export function AgentCard({
  agent,
  isDefault,
  onCheck
}: {
  agent: AgentStatus
  isDefault: boolean
  /** Look for the AIs again (after signing out). */
  onCheck: () => void
}): React.JSX.Element {
  const access = useAgentAccess(agent)
  const { signingOut, signOutError, signOutNow } = useAgentSignOut(agent, onCheck)
  const line = agentCardLine(agent, access.status)
  return (
    <Item
      variant="outline"
      className={cn(
        'group/agent gap-3 rounded-[12px] border-line bg-ink-2 p-3',
        isDefault && access.ready && 'border-[color-mix(in_srgb,var(--paper)_28%,transparent)]'
      )}
    >
      <ItemMedia className="size-8 shrink-0 self-center overflow-hidden rounded-[8px]">
        <img src={AGENT_TILE[agent.id]} alt="" className="size-8" />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-0">
        <ItemTitle className="text-[13.5px] leading-[1.6] font-medium text-paper">
          {AGENT_NAMES[agent.id]}
        </ItemTitle>
        <ItemDescription
          title={line}
          className="line-clamp-1 text-[11.5px] leading-[1.45] break-all text-text-faint"
        >
          {line}
        </ItemDescription>
        {signOutError && <small className="text-[11.5px] text-destructive">{signOutError}</small>}
        <SetupProgressBar p={access.progress} />
      </ItemContent>
      {!agent.installed ? (
        <AgentInstallButton installing={access.installing} onInstall={access.setUp} />
      ) : access.needsSignIn ? (
        <ItemActions className="basis-full justify-end">
          <AccessActions agent={agent} access={access} />
        </ItemActions>
      ) : (
        <AgentReadyActions
          agent={agent}
          isDefault={isDefault}
          signingOut={signingOut}
          onSignOut={() => void signOutNow()}
        />
      )}
    </Item>
  )
}
