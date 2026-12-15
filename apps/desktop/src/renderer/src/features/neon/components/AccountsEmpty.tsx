import type { AuthStatus } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { PeopleArt } from './PeopleArt'

/** Accounts before sign-in is ready: why, and the button that moves it on. */
export function AccountsEmpty({
  status,
  error,
  setUp,
  settingUp,
  rebind,
  rebinding
}: {
  status: Exclude<AuthStatus, { state: 'ready' }>
  error: string | null
  setUp: () => void
  settingUp: boolean
  rebind: () => void
  rebinding: boolean
}): React.JSX.Element {
  const say: Record<Exclude<AuthStatus['state'], 'ready'>, [string, string]> = {
    off: ['No accounts', 'Add Neon in Connectors to let people sign up and sign in.'],
    'no-account': [
      'Connect Neon first',
      'Add your Neon API key in Connectors, then come back here.'
    ],
    'no-database': [
      'No database yet',
      'Accounts live in the site’s database. Ask Forge for something that saves data first, or ask it to add sign-in.'
    ],
    unavailable: [
      'Sign-in isn’t available here',
      'Neon’s sign-in runs on Neon projects hosted on AWS. This site’s Neon project is hosted elsewhere, so it can’t use it.'
    ],
    moved: [
      'Your database moved to another Neon project',
      'This site’s DATABASE_URL now points at a different Neon project or branch than the one Forge set up. Forge won’t touch that project until you say so.'
    ],
    'not-set-up': [
      'Let people sign up and sign in',
      'Forge switches on Neon’s sign-in for this site. Accounts are kept in your Neon database, and each person only sees their own data.'
    ]
  }
  const [title, text] = say[status.state]
  return (
    <div className="preview-empty">
      <div className="db-empty">
        <PeopleArt />
        <h3>{title}</h3>
        <p className="muted">{text}</p>
        {error && <div className="msg-error">{error}</div>}
        {status.state === 'moved' && (
          <Button onClick={rebind} disabled={rebinding}>
            {rebinding ? <Icon name="loading" spin size={14} /> : null}
            Use the new Neon project
          </Button>
        )}
        {status.state === 'not-set-up' && (
          <Button onClick={setUp} disabled={settingUp}>
            {settingUp ? <Icon name="loading" spin size={14} /> : <Icon name="add" size={14} />}
            {settingUp ? 'Setting up sign-in…' : 'Set up sign-in'}
          </Button>
        )}
      </div>
    </div>
  )
}
