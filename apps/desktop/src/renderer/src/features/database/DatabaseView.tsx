import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { DataGrid } from './DataGrid'
import { useDatabase } from './hooks/useDatabase'
import { useAskForge } from './hooks/useAskForge'
import { DatabaseEmpty } from './components/DatabaseEmpty'
import { TableList } from './components/TableList'
import { RowsPager } from './components/RowsPager'

/** Read-only view of the project's own Neon tables. Changes go through the chat. */
export function DatabaseView({ projectId }: { projectId: string }): React.JSX.Element {
  const { setDraft } = useAskForge()
  const db = useDatabase(projectId)
  const { status, tables, picked, page, setPage, search, setSearch, query, setQuery } = db
  const { data, error } = db

  if (status?.state === 'empty') return <DatabaseEmpty setDraft={setDraft} />

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  return (
    <div className="code-split db-view">
      <TableList
        tables={tables}
        picked={picked}
        error={error}
        refresh={db.refresh}
        onPick={(t) => {
          db.setChosen({ schema: t.schema, name: t.name })
          setPage(0)
          setSearch('')
          setQuery('')
        }}
      />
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
            {data && pages > 1 && <RowsPager page={page} pages={pages} setPage={setPage} />}
          </>
        )}
      </div>
    </div>
  )
}
