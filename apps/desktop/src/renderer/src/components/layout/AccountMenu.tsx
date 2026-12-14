import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/Button'
import { COMPUTER } from '../../lib/osWords'
import { useAccountMenu } from './hooks/useAccountMenu'
import { AccountAgentRow } from './AccountAgentRow'
import { AccountGitHubRow } from './AccountGitHubRow'

/** Which AI accounts Forge is using on this Mac. */
export function AccountMenu(): React.JSX.Element {
  const {
    rows,
    usage,
    checking,
    detect,
    signInAgent,
    account,
    signOut,
    open,
    ref,
    toggle,
    connect,
    chooseRepositories,
    openSettings
  } = useAccountMenu()

  return (
    <div className="model-picker" ref={ref}>
      <IconButton title="Accounts" className={open ? 'on' : ''} onClick={toggle}>
        <Icon name="account" />
      </IconButton>
      {open && (
        <div className="menu account-menu">
          <div className="menu-label">AI accounts on this {COMPUTER}</div>
          {rows.length ? (
            rows.map((r) => (
              <AccountAgentRow
                key={r.id}
                row={r}
                usage={usage[r.id]}
                onSignIn={() => signInAgent(r.id)}
              />
            ))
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
          <button type="button" className="menu-row" onClick={openSettings}>
            <Icon name="settings-gear" size={14} />
            <span className="menu-text">Settings</span>
            <span className="muted" style={{ fontSize: 11 }}>
              ⌘,
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
