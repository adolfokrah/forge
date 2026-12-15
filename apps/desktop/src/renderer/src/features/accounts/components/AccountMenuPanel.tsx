import { ArrowsClockwise as RefreshCw, Gear as Settings } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import { COMPUTER } from '@renderer/lib/osWords'
import { cn } from '@renderer/lib/cn'
import type { useAccountMenu } from '../hooks/useAccountMenu'
import { LABEL, ROW } from '../lib/classes'
import { AccountAgentGroup } from './AccountAgentGroup'
import { AccountGitHubRow } from './AccountGitHubRow'

/** The account menu's contents: the AI accounts on this computer, GitHub, Check again, Settings. */
export function AccountMenuPanel({
  menu
}: {
  menu: ReturnType<typeof useAccountMenu>
}): React.JSX.Element {
  const { rows, usage, defaultId, checking, detect, account } = menu
  return (
    <>
      <div className={LABEL}>AI accounts on this {COMPUTER}</div>
      {rows.length ? (
        <div className="divide-y divide-line">
          {rows.map((r) => (
            <AccountAgentGroup
              key={r.id}
              row={r}
              usage={usage[r.id]}
              isDefault={r.id === defaultId}
            />
          ))}
        </div>
      ) : (
        <small className="block px-2 pb-2 text-[12.5px] text-text-faint">
          No AI tools downloaded yet.
        </small>
      )}
      <div className={LABEL}>GitHub</div>
      <AccountGitHubRow
        account={account}
        onChooseRepositories={menu.chooseRepositories}
        onSignOut={menu.signOut}
        onConnect={menu.connect}
      />
      <Button variant="ghost" className={ROW} disabled={checking} onClick={detect}>
        <RefreshCw className={cn('size-[15px]', checking && 'animate-spin')} />
        Check again
      </Button>
      <Separator className="mx-1 my-1 w-auto! bg-line" />
      <Button variant="ghost" className={ROW} onClick={menu.openSettings}>
        <Settings className="size-[15px]" />
        <span className="flex-1">Settings</span>
        <span className="text-[12px] text-text-faint">⌘,</span>
      </Button>
    </>
  )
}
