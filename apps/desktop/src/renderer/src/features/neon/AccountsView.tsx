import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { useSearch } from './hooks/useSearch'
import { useAccounts } from './hooks/useAccounts'
import { AccountsEmpty } from './components/AccountsEmpty'
import { AccountsTable } from './components/AccountsTable'

/** People who signed up to the site (Neon Auth): who, when, and removing an account. */
export function AccountsView({ projectId }: { projectId: string }): React.JSX.Element {
  const { search, setSearch, query, setQuery } = useSearch()
  const accounts = useAccounts(projectId, query)
  const { status, users, error } = accounts

  if (!status)
    return (
      <div className="preview-empty">
        {error ? (
          <div className="msg-error">{error}</div>
        ) : (
          <div className="thinking">
            <Icon name="loading" spin /> Loading…
          </div>
        )}
      </div>
    )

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
    <div className="db-main accounts-main">
      {error && <div className="msg-error">{error}</div>}
      <div className="db-bar">
        <b>Accounts</b>
        <span className="muted">
          {users
            ? `${users.length}${users.length === 500 ? '+' : ''} ${users.length === 1 ? 'person' : 'people'}`
            : ''}
        </span>
        <form
          className="cx-search db-search"
          onSubmit={(e) => {
            e.preventDefault()
            setQuery(search)
          }}
        >
          <Icon name="search" />
          <input
            placeholder="Search by name or email"
            aria-label="Search accounts"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
        <IconButton title="Refresh" onClick={accounts.refresh}>
          <Icon name="refresh" />
        </IconButton>
      </div>
      <div className="db-grid-wrap">
        {!users && !error && (
          <div className="thinking" style={{ padding: 12 }}>
            <Icon name="loading" spin /> Loading…
          </div>
        )}
        {users && !users.length && (
          <p className="muted" style={{ padding: 16 }}>
            {query ? 'No one matches.' : 'No one has signed up yet.'}
          </p>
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
    </div>
  )
}
