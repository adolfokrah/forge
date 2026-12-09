import { useEffect, useState } from 'react'
import type { DbRows, DbStatus, DbTable } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { useUi } from '@renderer/stores/ui'
import { DataGrid } from './DataGrid'

const EXAMPLES = [
  'Save every contact form message so I can read them later',
  'Add a newsletter sign-up that saves emails',
  'Let customers leave reviews on products'
]

/** Read-only view of the project's own Neon tables. Changes go through the chat. */
export function DatabaseView({ projectId }: { projectId: string }): React.JSX.Element {
  const [status, setStatus] = useState<DbStatus | null>(null)
  const [tables, setTables] = useState<DbTable[] | null>(null)
  const [picked, setPicked] = useState<DbTable | null>(null)
  const [data, setData] = useState<DbRows | null>(null)
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  // Search as the person types, once they pause (Enter still searches right away).
  useEffect(() => {
    if (search === query) return
    const t = setTimeout(() => {
      setPage(0)
      setQuery(search)
    }, 250)
    return () => clearTimeout(t)
  }, [search, query])
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const setDraft = useUi((s) => s.setDraft)

  // Status and tables; refreshed by the button and after each AI reply.
  useEffect(() => {
    let alive = true
    void (async () => {
      const s = await window.forge.db.status(projectId)
      if (!alive) return
      if (!s.success) return setError(s.error.message)
      setStatus(s.data)
      if (s.data.state !== 'ready') return
      const t = await window.forge.db.tables(projectId)
      if (!alive) return
      if (!t.success) return setError(t.error.message)
      setError(null)
      setTables(t.data)
      setPicked(
        (p) => t.data.find((x) => x.schema === p?.schema && x.name === p?.name) ?? t.data[0] ?? null
      )
    })()
    return () => {
      alive = false
    }
  }, [projectId, tick])

  useEffect(
    () =>
      window.forge.agents.onEvent(({ projectId: id, event }) => {
        if (id === projectId && event.type === 'done') setTick((t) => t + 1)
      }),
    [projectId]
  )

  useEffect(() => {
    if (!picked) return
    let alive = true
    void window.forge.db
      .rows(projectId, picked.schema, picked.name, { page, search: query })
      .then((r) => {
        if (!alive) return
        if (r.success) {
          setData(r.data)
          setError(null)
        } else setError(r.error.message)
      })
    return () => {
      alive = false
    }
  }, [projectId, picked, page, query, tick])

  if (status?.state === 'empty')
    return (
      <div className="preview-empty">
        <div className="db-empty">
          <Icon name="database" size={28} />
          <h3>No database yet</h3>
          <p className="muted">
            Forge creates it in your Neon account the first time you ask for something that saves
            data. Try one of these:
          </p>
          <div className="db-examples">
            {EXAMPLES.map((e) => (
              <button key={e} type="button" className="db-example" onClick={() => setDraft(e)}>
                <Icon name="comment" />
                <span>{e}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    )

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  return (
    <div className="code-split db-view">
      <div className="cx-side db-side">
        <div className="pane-head">
          <span className="section-label title">Tables</span>
          <IconButton title="Refresh" onClick={() => setTick((t) => t + 1)}>
            <Icon name="refresh" />
          </IconButton>
        </div>
        <div className="cx-side-scroll">
          {!tables && !error && (
            <div className="thinking" style={{ padding: 12 }}>
              <Icon name="loading" spin /> Loading…
            </div>
          )}
          {tables?.length === 0 && (
            <p className="muted" style={{ padding: 12, fontSize: 12 }}>
              The database is set up but has no tables yet.
            </p>
          )}
          {tables?.map((t) => (
            <div
              key={`${t.schema}.${t.name}`}
              className={cn(
                'db-table',
                picked?.name === t.name && picked.schema === t.schema && 'selected'
              )}
              onClick={() => {
                setPicked(t)
                setPage(0)
                setSearch('')
                setQuery('')
              }}
            >
              <Icon name={t.schema === 'neon_auth' ? 'account' : 'table'} />
              <span className="db-name">{t.label}</span>
              <span className="badge">{t.rows}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="db-main">
        {error && <div className="msg-error">{error}</div>}
        {picked && (
          <>
            <div className="db-bar">
              <b>{picked.label}</b>
              <span className="muted">
                {data ? `${data.total} row${data.total === 1 ? '' : 's'}` : ''}
              </span>
              <form
                className="cx-search db-search"
                onSubmit={(e) => {
                  e.preventDefault()
                  setPage(0)
                  setQuery(search)
                }}
              >
                <Icon name="search" />
                <input
                  placeholder="Search"
                  aria-label="Search rows"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </form>
              <Button
                variant="secondary"
                style={{ height: 24 }}
                title="Changes go through the chat, so nothing breaks by accident"
                onClick={() => setDraft(`In the ${picked.label} table, `)}
              >
                <Icon name="sparkle" size={14} /> Ask Forge to change this…
              </Button>
            </div>
            <div className="db-grid-wrap">
              {data && (
                <DataGrid
                  key={`${picked.schema}.${picked.name}`}
                  table={`${projectId}:${picked.schema}.${picked.name}`}
                  data={data}
                />
              )}
              {data && !data.rows.length && (
                <p className="muted" style={{ padding: 16 }}>
                  {query ? 'No rows match.' : 'No rows yet.'}
                </p>
              )}
            </div>
            {data && pages > 1 && (
              <div className="db-pager">
                <IconButton
                  title="Previous page"
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  <Icon name="chevron-left" />
                </IconButton>
                <span>
                  Page {page + 1} of {pages}
                </span>
                <IconButton
                  title="Next page"
                  disabled={page + 1 >= pages}
                  onClick={() => setPage(page + 1)}
                >
                  <Icon name="chevron-right" />
                </IconButton>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
