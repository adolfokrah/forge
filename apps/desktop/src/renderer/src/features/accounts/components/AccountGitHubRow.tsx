import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import type { GitHubAccount } from '@shared/models'
import { LINK } from '../lib/classes'

/** The GitHub row in the account menu: who is signed in, with its links, or Connect. */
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
    <div
      className="flex items-center gap-2.5 rounded-[7px] px-2 py-[7px] text-[13.5px] leading-[1.6] text-paper"
      data-agent="github"
    >
      <Icon name="github" size={16} className="text-text-muted" />
      <span className="min-w-0 flex-1 truncate">{account ? account.login : 'Not connected'}</span>
      {account ? (
        <>
          <Button variant="ghost" className={LINK} onClick={onChooseRepositories}>
            Choose repositories
          </Button>
          <Button variant="ghost" className={LINK} onClick={onSignOut}>
            Sign out
          </Button>
        </>
      ) : (
        <Button variant="ghost" className={LINK} onClick={onConnect}>
          Connect
        </Button>
      )}
    </div>
  )
}
