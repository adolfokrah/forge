import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from '@renderer/components/ui/resizable'
import { Spinner } from '@renderer/components/ui/spinner'
import { AddCustomMcp } from './components/AddCustomMcp'
import { AddMcpDialog } from './components/AddMcpDialog'
import { AddedRow } from './components/AddedRow'
import { ConnectorsHeader } from './components/ConnectorsHeader'
import { CustomMcpRow } from './components/CustomMcpRow'
import { Detail } from './components/Detail'
import { MoreCell } from './components/MoreCell'
import { SectionLabel } from './components/SectionLabel'
import { useConnectorsView } from './hooks/useConnectorsView'
import { useCustomMcps } from './hooks/useCustomMcps'
import { usePanelLayout } from '@renderer/hooks/usePanelLayout'

/**
 * The Connectors page (frame split-connectors), opened from the sidebar: what's in the
 * project, what can be added, custom MCP servers, and the open connector's detail.
 */
export function ConnectorsView({
  projectId,
  focus
}: {
  projectId: string
  /** Opens this connector when the page is asked for it (e.g. from chat). */
  focus: string | null
}): React.JSX.Element {
  const v = useConnectorsView(projectId, focus)
  const layout = usePanelLayout('connectors')
  const mcp = useCustomMcps(projectId)
  const searching = !!v.query.trim() || !!v.category
  const addedCount = v.added.length + (searching ? 0 : mcp.list.length)

  return (
    <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1 bg-ink" {...layout}>
      <ResizablePanel id="list" minSize={420}>
        <div className="flex h-full min-h-0 flex-col overflow-y-auto px-7 pt-[30px] pb-5">
          <ConnectorsHeader
            query={v.query}
            setQuery={v.setQuery}
            categories={v.categories}
            category={v.category}
            setCategory={v.setCategory}
          />
          {v.error && <p className="mb-3 text-[13.5px] text-destructive">{v.error}</p>}
          {!v.list && !v.error && (
            <p className="flex items-center gap-2 text-[13.5px] text-text-muted">
              <Spinner /> Loading…
            </p>
          )}
          {addedCount > 0 && (
            <>
              <SectionLabel title={`Added to ${v.projectName}`} count={addedCount} />
              <div className="mb-[18px] flex-none overflow-hidden rounded-[12px] border border-line bg-ink-2">
                {v.added.map((c) => (
                  <AddedRow
                    key={c.id}
                    c={c}
                    selected={v.current?.id === c.id}
                    onOpen={() => v.open(c.id)}
                  />
                ))}
                {!searching &&
                  mcp.list.map((s) => (
                    <CustomMcpRow
                      key={s.id}
                      s={s}
                      busy={mcp.busy}
                      onSignIn={() => mcp.signIn(s.id)}
                      onRemove={() => mcp.remove(s.id)}
                    />
                  ))}
              </div>
            </>
          )}
          {mcp.error && <p className="mb-3 text-[13.5px] text-destructive">{mcp.error}</p>}
          {v.more.length > 0 && (
            <>
              <SectionLabel title="Add more" count={v.more.length} />
              <div className="grid flex-none grid-cols-2 gap-x-5 border-t border-line">
                {v.more.map((c) => (
                  <MoreCell
                    key={c.id}
                    c={c}
                    selected={v.current?.id === c.id}
                    onOpen={() => v.open(c.id)}
                    onAdd={() => v.add(c.id)}
                  />
                ))}
              </div>
            </>
          )}
          {v.list && searching && !v.added.length && !v.more.length && (
            <p className="text-[13.5px] text-text-muted">No connectors found for “{v.query}”.</p>
          )}
          <div className="mt-auto pt-[14px]">
            <AddCustomMcp onAdd={() => mcp.setAdding(true)} />
          </div>
          {mcp.adding && (
            <AddMcpDialog projectId={projectId} onClose={() => mcp.setAdding(false)} />
          )}
        </div>
      </ResizablePanel>
      {v.current && v.list && (
        <>
          <ResizableHandle />
          <ResizablePanel id="detail" defaultSize={340} minSize={300} maxSize={600}>
            <Detail
              key={v.current.id}
              projectId={projectId}
              c={v.current}
              all={v.list}
              onChange={v.load}
              onClose={v.closeDetail}
            />
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  )
}
