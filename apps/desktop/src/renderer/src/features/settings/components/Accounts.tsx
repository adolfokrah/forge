import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useAppSettingsForm } from '../hooks/useAppSettingsForm'
import { useGitHubAccountActions } from '../hooks/useGitHubAccountActions'

/** Accounts: GitHub sign-in, and how new projects are backed up there. */
export function Accounts(): React.JSX.Element {
  const { account, startSignIn, switchAccount, signOut } = useGitHubAccountActions()
  const { settings, save } = useAppSettingsForm()
  return (
    <>
      <div className="provider-card">
        <div className="pl" style={{ background: '#24292F' }}>
          <Icon name="github" size={18} />
        </div>
        <div>
          <div style={{ color: 'var(--fg-strong)' }}>GitHub</div>
          <div className="sub">{account ? `Signed in as ${account.login}` : 'Not connected'}</div>
        </div>
        {account ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="secondary" onClick={switchAccount}>
              Switch account
            </Button>
            <Button variant="secondary" onClick={signOut}>
              Sign out
            </Button>
          </div>
        ) : (
          <Button onClick={() => void startSignIn()}>Connect</Button>
        )}
      </div>
      <div className="setting" style={{ marginTop: 12 }}>
        <div className="lbl">Back up to GitHub automatically</div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={settings.autoBackup}
            onChange={(e) => save({ autoBackup: e.target.checked })}
          />
          New projects upload every new version to GitHub. When off, you upload when you choose.
        </label>
      </div>
      <div className="setting">
        <div className="lbl">Who can see new GitHub copies</div>
        <div className="desc">What Forge picks first when you save a project to GitHub.</div>
        <select
          aria-label="Who can see new GitHub copies"
          value={settings.newReposPrivate ? 'private' : 'public'}
          onChange={(e) => save({ newReposPrivate: e.target.value === 'private' })}
        >
          <option value="private">Private</option>
          <option value="public">Public</option>
        </select>
      </div>
    </>
  )
}
