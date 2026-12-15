import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { ErrorNote } from '@renderer/features/database/components/ErrorNote'
import { SearchField } from '@renderer/features/database/components/SearchField'
import {
  BAR,
  MAIN,
  PAGER,
  QUIET,
  ROWS,
  ROWS_NOTE,
  SQUARE_BUTTON
} from '@renderer/features/database/lib/classes'
import { useSearch } from './hooks/useSearch'
import { useAccounts } from './hooks/useAccounts'
import { peopleCount } from './lib/format'
import { AccountsEmpty } from './components/AccountsEmpty'
import { AccountsTable } from './components/AccountsTable'
import { NeonLoading } from './components/NeonLoading'

/** People who signed up to the site (frame split-neon-accounts): who, when, and removing one. */
export function AccountsView({ projectId }: { projectId: string }): React.JSX.Element {
  const { search, setSearch, query, setQuery } = useSearch()
  const accounts = useAccounts(projectId, query)
  const { status, users, error } = accounts

  if (!status) return <NeonLoading error={error} />

  if (status.state !== 'ready')
    return (
      <AccountsEmpty
        status={status}
        error={error}
        setUp={accounts.setUp}
        settingUp={accounts.settingUp}
        rebind={accounts.rebind}
        rebinding={accounts.rebinding}
      />
    )

  return (
    <div className={cn(MAIN, 'text-[13.5px]')}>
      {error && <ErrorNote message={error} className="m-3" />}
      <div className={BAR}>
        <b className="font-medium">Accounts</b>
        <span className={QUIET}>{users ? peopleCount(users.length) : ''}</span>
        <span className="flex-1" />
        <SearchField
          value={search}
          onChange={setSearch}
          onSubmit={() => setQuery(search)}
          placeholder="Search by name or email"
          label="Search accounts"
          className="w-[210px]"
        />
        <Button
          variant="ghost"
          size="icon"
          title="Refresh"
          className={SQUARE_BUTTON}
          onClick={accounts.refresh}
        >
          <Icon name="refresh" />
        </Button>
      </div>
      <div className={ROWS}>
        {!users && !error && (
          <div className={cn(ROWS_NOTE, 'flex items-center gap-2')}>
            <Spinner /> Loading…
          </div>
        )}
        {users && !users.length && (
          <p className={ROWS_NOTE}>{query ? 'No one matches.' : 'No one has signed up yet.'}</p>
        )}
        {!!users?.length && (
          <AccountsTable
            users={users}
            confirm={accounts.confirm}
            setConfirm={accounts.setConfirm}
            remove={accounts.remove}
          />
        )}
      </div>
      <div className={PAGER}>
        <span className={QUIET}>
          People who signed up on your site. Each person only sees their own data.
        </span>
      </div>
    </div>
  )
}
