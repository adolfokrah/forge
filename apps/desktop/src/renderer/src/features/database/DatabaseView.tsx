import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from '@renderer/components/ui/resizable'
import { usePanelLayout } from '@renderer/hooks/usePanelLayout'
import { cn } from '@renderer/lib/cn'
import { DataGrid } from './DataGrid'
import { useDatabase } from './hooks/useDatabase'
import { useAskForge } from './hooks/useAskForge'
import { DatabaseEmpty } from './components/DatabaseEmpty'
import { TableList } from './components/TableList'
import { RowsPager } from './components/RowsPager'
import { SearchField } from './components/SearchField'
import { ErrorNote } from './components/ErrorNote'
import { rowCount, rowRange } from './lib/rows'
import { BAR, MAIN, QUIET, ROWS, ROWS_NOTE } from './lib/classes'

/** Read-only view of the project's own Neon tables (frame split-neon). Changes go through the chat. */
export function DatabaseView({ projectId }: { projectId: string }): React.JSX.Element {
  const { setDraft } = useAskForge()
  const db = useDatabase(projectId)
  const { status, tables, picked, page, setPage, search, setSearch, query, setQuery } = db
  const { data, error } = db
  const layout = usePanelLayout('database')

  if (status?.state === 'empty') return <DatabaseEmpty setDraft={setDraft} />

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="min-h-0 flex-1 text-[13.5px]"
      {...layout}
    >
      <ResizablePanel id="tables" defaultSize={200} minSize={150} maxSize={480}>
        <TableList
          tables={tables}
          picked={picked}
          error={error}
          onPick={(t) => {
            db.setChosen({ schema: t.schema, name: t.name })
            setPage(0)
            setSearch('')
            setQuery('')
          }}
        />
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel id="rows" minSize={320}>
        <div className={cn(MAIN, 'h-full')}>
          {error && <ErrorNote message={error} className="m-3" />}
          {picked && (
            <>
              <div className={BAR}>
                <b className="font-mono font-medium">{picked.label}</b>
                <span className={QUIET}>{data ? rowCount(data.total) : ''}</span>
                <span className="flex-1" />
                <SearchField
                  value={search}
                  onChange={setSearch}
                  onSubmit={() => {
                    setPage(0)
                    setQuery(search)
                  }}
                  placeholder="Search rows"
                  label="Search rows"
                />
              </div>
              <div className={ROWS}>
                {data && (
                  <DataGrid
                    key={`${picked.schema}.${picked.name}`}
                    table={`${projectId}:${picked.schema}.${picked.name}`}
                    data={data}
                  />
                )}
                {data && !data.rows.length && (
                  <p className={ROWS_NOTE}>{query ? 'No rows match.' : 'No rows yet.'}</p>
                )}
              </div>
              {data && (
                <RowsPager text={rowRange(data)} page={page} pages={pages} setPage={setPage} />
              )}
            </>
          )}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
