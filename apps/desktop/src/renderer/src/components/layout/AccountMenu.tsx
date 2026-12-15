import { Icon } from '@renderer/components/ui/Icon'
import { COMPUTER } from '../../lib/osWords'
import type { useAccountMenu } from './hooks/useAccountMenu'

/** What the panel lists and does (the menu's open state and its trigger stay with the trigger). */
export type AccountMenuItems = Omit<ReturnType<typeof useAccountMenu>, 'ref' | 'open' | 'toggle'>
import { AccountAgentRow } from './AccountAgentRow'
import { AccountGitHubRow } from './AccountGitHubRow'

/** The account menu's panel: which AI accounts Forge is using on this Mac, GitHub, Settings. */
export function AccountMenu({
  menu,
  className
}: {
  menu: AccountMenuItems
  className?: string
}): React.JSX.Element {
  const { rows, usage, checking, detect, account, signOut, connect, chooseRepositories } = menu
  return (
    <div className={`menu account-menu ${className ?? ''}`}>
      <div className="menu-label">AI accounts on this {COMPUTER}</div>
      {rows.length ? (
        rows.map((r) => <AccountAgentRow key={r.id} row={r} usage={usage[r.id]} />)
      ) : (
        <small className="muted account-none">No AI tools downloaded yet.</small>
      )}
      <div className="menu-label">GitHub</div>
      <AccountGitHubRow
        account={account}
        onChooseRepositories={chooseRepositories}
        onSignOut={signOut}
        onConnect={connect}
      />
      <button type="button" className="menu-row" disabled={checking} onClick={detect}>
        <Icon name="refresh" spin={checking} size={14} />
        <span className="menu-text">Check again</span>
      </button>
      <div className="menu-sep" />
      <button type="button" className="menu-row" onClick={menu.openSettings}>
        <Icon name="settings-gear" size={14} />
        <span className="menu-text">Settings</span>
        <span className="muted" style={{ fontSize: 11 }}>
          ⌘,
        </span>
      </button>
    </div>
  )
}
