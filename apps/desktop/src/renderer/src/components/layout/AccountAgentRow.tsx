import { Icon } from '@renderer/components/ui/Icon'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { UsageBars } from '@renderer/components/UsageBars'
import type { AgentUsage, SetupProgress } from '@shared/models'
import type { AccountRow } from '@renderer/lib/account-rows'
import { useSetup } from '@renderer/stores/setup'

/** The model family for a brand mark. */
const familyOf = (id: AccountRow['id']): 'claude' | 'gpt' | 'deepseek' | 'antigravity' =>
  id === 'codex' ? 'gpt' : id

const loginTarget = (id: AccountRow['id']): SetupProgress['target'] =>
  id === 'claude'
    ? 'claude-login'
    : id === 'codex'
      ? 'codex-login'
      : id === 'deepseek'
        ? 'deepseek-login'
        : 'antigravity-login'

/** One AI account in the account menu, with its plan usage when signed in. */
export function AccountAgentRow({
  row,
  usage,
  onSignIn
}: {
  row: AccountRow
  usage: AgentUsage | undefined
  onSignIn: () => void
}): React.JSX.Element {
  const signingIn = useSetup((s) => s.progress[loginTarget(row.id)]?.state === 'waiting')
  return (
    <div className="account-row" data-agent={row.id}>
      <BrandIcon family={familyOf(row.id)} size={20} />
      <div className="menu-text">
        {row.name}
        <small>{row.detail}</small>
        {row.ok && <UsageBars usage={usage} />}
      </div>
      {row.ok ? (
        <Icon name="pass-filled" className="ok" size={14} />
      ) : (
        <button type="button" className="btn" disabled={signingIn} onClick={onSignIn}>
          {signingIn ? 'Signing in…' : 'Sign in'}
        </button>
      )}
    </div>
  )
}
