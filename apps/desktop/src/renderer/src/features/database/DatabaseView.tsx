import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import type { DbRows, DbStatus, DbTable } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { useUi } from '@renderer/stores/ui'
import { unwrap } from '@renderer/lib/query'
import { DataGrid } from './DataGrid'

const EXAMPLES = [
  'Save every contact form message so I can read them later',
  'Add a newsletter sign-up that saves emails',
  'Let customers leave reviews on products'
]

/** Read-only view of the project's own Neon tables. Changes go through the chat. */
export function DatabaseView({ projectId }: { projectId: string }): React.JSX.Element {
  const client = useQueryClient()
  const [chosen, setChosen] = useState<{ schema: string; name: string } | null>(null)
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
  const setDraft = useUi((s) => s.setDraft)

  // Cached per project, so coming back to the tab shows the last tables and rows at once
  // while they refresh. They refresh after each AI reply too (useNeonRefresh).
  const statusQ = useQuery({
    queryKey: ['neon', 'db', projectId, 'status'],
    queryFn: () => unwrap(window.forge.db.status(projectId))
  })
  const status: DbStatus | undefined = statusQ.data
  const tablesQ = useQuery({
    queryKey: ['neon', 'db', projectId, 'tables'],
    queryFn: () => unwrap(window.forge.db.tables(projectId)),
    enabled: status?.state === 'ready'
  })
  const tables: DbTable[] | undefined = tablesQ.data
  const picked =
    tables?.find((t) => t.schema === chosen?.schema && t.name === chosen?.name) ??
    tables?.[0] ??
    null
  const rowsQ = useQuery({
    queryKey: ['neon', 'db', projectId, 'rows', picked?.schema, picked?.name, page, query],
    queryFn: () =>
      unwrap(
        window.forge.db.rows(projectId, picked!.schema, picked!.name, { page, search: query })
      ),
    enabled: !!picked,
    // Paging and searching keep the last rows on screen until the new ones arrive.
    placeholderData: keepPreviousData
  })
  const data: DbRows | undefined = rowsQ.data
  const error = (statusQ.error ?? tablesQ.error ?? rowsQ.error)?.message ?? null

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
          <IconButton
            title="Refresh"
            onClick={() => void client.invalidateQueries({ queryKey: ['neon', 'db', projectId] })}
          >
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
                setChosen({ schema: t.schema, name: t.name })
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
