import type { AgentStatus, AgentUsage } from '@shared/models'
import { Badge } from '@renderer/components/ui/badge'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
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
import { AgentUsageMeters } from './AgentUsageMeters'

/**
 * One AI helper as a card: install it, give it access, or (when ready) sign it out, with
 * how much of its plan is used.
 */
export function AgentCard({
  agent,
  isDefault,
  usage,
  onCheck
}: {
  agent: AgentStatus
  isDefault: boolean
  usage: AgentUsage | undefined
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
        'group/agent gap-3 rounded-[14px] border-line bg-ink-2 p-[14px]',
        isDefault && access.ready && 'border-[color-mix(in_srgb,var(--paper)_28%,transparent)]'
      )}
    >
      <ItemMedia className="size-10 shrink-0 self-center overflow-hidden rounded-[10px] shadow-[0_6px_16px_-8px_var(--shade)]">
        <img src={AGENT_TILE[agent.id]} alt="" className="size-10" />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-0">
        <ItemTitle className="w-full min-w-0 text-[14.5px] leading-[1.6] font-medium whitespace-nowrap text-paper">
          <span className="truncate">{AGENT_NAMES[agent.id]}</span>
          {isDefault && access.ready && (
            <Badge className="h-[18px] shrink-0 rounded-full border-0 bg-ink-3 px-[7px] text-[11px] font-medium text-paper">
              Default
            </Badge>
          )}
        </ItemTitle>
        <ItemDescription
          title={line}
          className="line-clamp-1 text-[12.5px] leading-[1.45] break-all text-text-faint"
        >
          {line}
        </ItemDescription>
        {signOutError && <small className="text-[12.5px] text-destructive">{signOutError}</small>}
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
          signingOut={signingOut}
          onSignOut={() => void signOutNow()}
        />
      )}
      {access.ready && (
        <ItemFooter className="mt-1 border-t border-line pt-3">
          <AgentUsageMeters usage={usage} />
        </ItemFooter>
      )}
    </Item>
  )
}
