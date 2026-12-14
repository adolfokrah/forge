import { Icon } from '@renderer/components/ui/Icon'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { UsageBars } from '@renderer/components/UsageBars'
import type { AgentUsage } from '@shared/models'
import type { AccountRow } from '@renderer/lib/account-rows'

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
  return (
    <div className="account-row" data-agent={row.id}>
      <BrandIcon family={familyOf(row.id)} size={20} />
      <div className="menu-text">
        {row.name}
        <small>{row.detail}</small>
        {row.ok && <UsageBars usage={usage} />}
      </div>
      <Icon
        name={row.ok ? 'pass-filled' : 'circle-large-outline'}
        className={row.ok ? 'ok' : 'muted'}
        size={14}
      />
    </div>
  )
}
