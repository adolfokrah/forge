import { useEffect, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AuthStatus, AuthUser } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { unwrap } from '@renderer/lib/query'

const when = (iso: string): string => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

/** People who signed up to the site (Neon Auth): who, when, and removing an account. */
export function AccountsView({ projectId }: { projectId: string }): React.JSX.Element {
  const client = useQueryClient()
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  // Search as the person types, once they pause (Enter still searches right away).
  useEffect(() => {
    if (search === query) return
    const t = setTimeout(() => setQuery(search), 250)
    return () => clearTimeout(t)
  }, [search, query])
  const [confirm, setConfirm] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)

  const base = ['neon', 'accounts', projectId]
  const statusQ = useQuery({
    queryKey: [...base, 'status'],
    queryFn: () => unwrap(window.forge.accounts.status(projectId))
  })
  const status: AuthStatus | undefined = statusQ.data
  const usersQ = useQuery({
    queryKey: [...base, 'users', query],
    queryFn: () => unwrap(window.forge.accounts.list(projectId, query)),
    enabled: status?.state === 'ready',
    placeholderData: keepPreviousData
  })
  const users: AuthUser[] | undefined = usersQ.data
  const error = failed ?? (statusQ.error ?? usersQ.error)?.message ?? null

  const setUpM = useMutation({
    mutationFn: () => unwrap(window.forge.accounts.setUp(projectId)),
    onError: (e) => setFailed(e.message),
    onSuccess: (next) => {
      setFailed(null)
      client.setQueryData([...base, 'status'], next)
      void client.invalidateQueries({ queryKey: base })
    }
  })

  // The person agrees to use the Neon project the site's database now points at.
  const rebindM = useMutation({
    mutationFn: () => unwrap(window.forge.storage.useCurrentProject(projectId)),
    onError: (e) => setFailed(e.message),
    onSuccess: () => {
      setFailed(null)
      void client.invalidateQueries({ queryKey: ['neon'] })
    }
  })

  const removeM = useMutation({
    mutationFn: (id: string) => unwrap(window.forge.accounts.remove(projectId, id)),
    onMutate: () => setConfirm(null),
    onError: (e) => setFailed(e.message),
    onSuccess: () => {
      setFailed(null)
      void client.invalidateQueries({ queryKey: [...base, 'users'] })
    }
  })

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

  if (status.state !== 'ready') {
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
            <Button onClick={() => rebindM.mutate()} disabled={rebindM.isPending}>
              {rebindM.isPending ? <Icon name="loading" spin size={14} /> : null}
              Use the new Neon project
            </Button>
          )}
          {status.state === 'not-set-up' && (
            <Button onClick={() => setUpM.mutate()} disabled={setUpM.isPending}>
              {setUpM.isPending ? (
                <Icon name="loading" spin size={14} />
              ) : (
                <Icon name="add" size={14} />
              )}
              {setUpM.isPending ? 'Setting up sign-in…' : 'Set up sign-in'}
            </Button>
          )}
        </div>
      </div>
    )
  }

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
        <IconButton
          title="Refresh"
          onClick={() => void client.invalidateQueries({ queryKey: base })}
        >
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
          <table className="db-grid">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th style={{ width: 110 }}>Email checked</th>
                <th style={{ width: 170 }}>Joined</th>
                <th style={{ width: 120 }} />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name || <span className="muted">No name</span>}</td>
                  <td title={u.email}>{u.email}</td>
                  <td>{u.verified ? 'Yes' : <span className="muted">Not yet</span>}</td>
                  <td>{when(u.created)}</td>
                  <td className="files-actions">
                    {confirm === u.id ? (
                      <>
                        <Button
                          variant="secondary"
                          style={{ height: 22 }}
                          onClick={() => removeM.mutate(u.id)}
                        >
                          Remove
                        </Button>
                        <IconButton title="Keep this account" onClick={() => setConfirm(null)}>
                          <Icon name="close" />
                        </IconButton>
                      </>
                    ) : (
                      <IconButton title="Remove this account" onClick={() => setConfirm(u.id)}>
                        <Icon name="trash" />
                      </IconButton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

/** Two people for the Accounts empty states, a shade lighter than the background (like Storage's folder). */
function PeopleArt(): React.JSX.Element {
  return (
    <svg className="files-art" viewBox="0 0 64 52" width="64" height="52" aria-hidden="true">
      <circle className="back" cx="42" cy="15" r="8" />
      <path className="back" d="M28 46c0-8.3 6.3-15 14-15s14 6.7 14 15z" />
      <circle className="front" cx="24" cy="19" r="9" />
      <path className="front" d="M8 49c0-9.4 7.2-17 16-17s16 7.6 16 17z" />
    </svg>
  )
}
