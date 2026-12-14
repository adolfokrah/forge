import { Icon } from '@renderer/components/ui/Icon'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { UsageBars } from '@renderer/components/UsageBars'
import { SetupProgressNote } from '@renderer/components/SetupProgressNote'
import type { AgentUsage } from '@shared/models'
import type { AccountRow } from '@renderer/lib/account-rows'
import { AgentSignInButton } from '@renderer/features/agents/components/AgentSignInButton'
import { useAgentAccess } from '@renderer/features/agents/hooks/useAgentAccess'

/** The model family for a brand mark. */
const familyOf = (id: AccountRow['id']): 'claude' | 'gpt' | 'deepseek' | 'antigravity' =>
  id === 'codex' ? 'gpt' : id

/** One AI account in the account menu, with its plan usage when signed in. */
export function AccountAgentRow({
  row,
  usage
}: {
  row: AccountRow
  usage: AgentUsage | undefined
}): React.JSX.Element {
  const access = useAgentAccess(row.agent)
  return (
    <div className="account-row" data-agent={row.id}>
      <BrandIcon family={familyOf(row.id)} size={20} />
      <div className="menu-text">
        {row.name}
        <small>{row.detail}</small>
        <SetupProgressNote p={access.progress} />
        {access.ready && <UsageBars usage={usage} />}
      </div>
      {access.ready ? (
        <Icon name="pass-filled" className="ok" size={14} />
      ) : (
        <AgentSignInButton
          agent={row.id}
          variant="primary"
          waiting={access.waiting}
          onSignIn={access.signIn}
          disabled={access.installing}
        />
      )}
    </div>
  )
}
