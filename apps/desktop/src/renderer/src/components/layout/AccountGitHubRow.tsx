import { Icon } from '@renderer/components/ui/Icon'
import type { GitHubAccount } from '@shared/models'

/** The GitHub row in the account menu: who is signed in, with Sign out or Connect. */
export function AccountGitHubRow({
  account,
  onChooseRepositories,
  onSignOut,
  onConnect
}: {
  account: GitHubAccount | null
  onChooseRepositories: () => void
  onSignOut: () => void
  onConnect: () => void
}): React.JSX.Element {
  return (
    <div className="account-row" data-agent="github">
      <Icon name="github" size={18} />
      <div className="menu-text">
        {account ? `Signed in as ${account.login}` : 'Not connected'}
        <small>
          {account
            ? 'Save, sync and share projects on GitHub.'
            : 'Connect to save projects to GitHub or open them from there.'}
        </small>
        {account && (
          <a className="link" style={{ fontSize: 11 }} onClick={onChooseRepositories}>
            Choose which repositories Forge can use
          </a>
        )}
      </div>
      {account ? (
        <button type="button" className="btn secondary" style={{ height: 22 }} onClick={onSignOut}>
          Sign out
        </button>
      ) : (
        <button type="button" className="btn" style={{ height: 22 }} onClick={onConnect}>
          Connect
        </button>
      )}
    </div>
  )
}
