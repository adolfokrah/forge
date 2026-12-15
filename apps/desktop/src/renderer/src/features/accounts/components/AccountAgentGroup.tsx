import type { AgentUsage } from '@shared/models'
import { Badge } from '@renderer/components/ui/badge'
import type { AccountRow } from '@renderer/lib/account-rows'
import { AgentSignInButton } from '@renderer/features/agents/components/AgentSignInButton'
import { useAgentAccess } from '@renderer/features/agents/hooks/useAgentAccess'
import { SetupProgressBar } from '@renderer/features/setup/components/SetupProgressBar'
import { AGENT_TILE } from '@renderer/features/setup/lib/tiles'
import { usageCells } from '../lib/usage-cells'
import { UsageCellView } from './UsageCellView'

/** One AI in the account menu: its tile, plan and sign-in state, and how much of the plan is used. */
export function AccountAgentGroup({
  row,
  usage,
  isDefault
}: {
  row: AccountRow
  usage: AgentUsage | undefined
  isDefault: boolean
}): React.JSX.Element {
  const access = useAgentAccess(row.agent)
  const cells = access.ready ? usageCells(usage) : []
  return (
    <div className="grid grid-cols-2 gap-x-4 p-2" data-agent={row.id}>
      <div className="col-span-2 mb-1.5 flex items-center gap-2.5">
        <img src={AGENT_TILE[row.id]} alt="" className="size-6 shrink-0 rounded-[6px]" />
        <div className="min-w-0 flex-1">
          <b className="flex items-center gap-1.5 text-[13px] leading-[1.6] font-medium text-paper">
            {row.name}
            {isDefault && access.ready && (
              <Badge className="h-auto px-1.5 py-0 text-[10px] leading-[1.6]">Default</Badge>
            )}
          </b>
          <small className="block text-[11px] leading-[1.6] text-text-faint">{row.detail}</small>
          <SetupProgressBar p={access.progress} />
        </div>
        {!access.ready && (
          <AgentSignInButton
            agent={row.id}
            variant="primary"
            waiting={access.waiting}
            onSignIn={access.signIn}
            disabled={access.installing}
          />
        )}
      </div>
      {cells.map((c) => (
        <UsageCellView key={c.label} cell={c} wide={cells.length === 1} />
      ))}
      {access.ready && cells.length === 0 && (
        <small className="col-span-2 pl-[34px] text-[11px] leading-[1.6] text-text-faint">
          Usage shows after your next message with this AI.
        </small>
      )}
    </div>
  )
}
