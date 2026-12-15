import type { AuthStatus } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { ACCOUNTS_EMPTY } from '../lib/empty-text'
import { PeopleArt } from './PeopleArt'
import { NeonEmpty } from './NeonEmpty'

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
  const [title, text] = ACCOUNTS_EMPTY[status.state]
  return (
    <NeonEmpty art={<PeopleArt />} title={title} text={text} error={error}>
      {status.state === 'moved' && (
        <Button size="sm" onClick={rebind} disabled={rebinding}>
          {rebinding && <Spinner className="size-[14px]" />}
          Use the new Neon project
        </Button>
      )}
      {status.state === 'not-set-up' && (
        <Button size="sm" onClick={setUp} disabled={settingUp}>
          {settingUp ? (
            <Spinner className="size-[14px]" />
          ) : (
            <Icon name="add" className="size-[14px]" />
          )}
          {settingUp ? 'Setting up sign-in…' : 'Set up sign-in'}
        </Button>
      )}
    </NeonEmpty>
  )
}
