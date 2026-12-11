import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Detail } from './components/Detail'
import { Row } from './components/Row'
import { Section } from './components/Section'
import { CustomMcpSection } from './components/CustomMcpSection'
import { useConnectorsView } from './hooks/useConnectorsView'

/** The project's Connectors tab: list on the left, detail page on the right. */
export function ConnectorsView({
  projectId,
  focus
}: {
  projectId: string
  /** Opens this connector when the tab is asked for it (e.g. from chat). */
  focus: string | null
}): React.JSX.Element {
  const { list, error, query, setQuery, setPicked, load, shown, current, add } = useConnectorsView(
    projectId,
    focus
  )
  const row = (c: ConnectorInfo): React.JSX.Element => (
    <Row
      key={c.id}
      c={c}
      selected={current?.id === c.id}
      onOpen={() => setPicked(c.id)}
      onAdd={() => add(c.id)}
    />
  )

  return (
    <div className="code-split connectors-view">
      <div className="cx-side">
        <div className="cx-side-search">
          <div className="cx-search">
            <Icon name="search" />
            <input
              placeholder="Search connectors"
              aria-label="Search connectors"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="cx-side-scroll">
          {error && <div className="msg-error">{error}</div>}
          {!list && !error && (
            <div className="thinking" style={{ padding: 12 }}>
              <Icon name="loading" spin /> Loading…
            </div>
          )}
          {query.trim() ? (
            shown.length ? (
              shown.map(row)
            ) : (
              <div className="cx-empty">No connectors found for “{query}”.</div>
            )
          ) : (
            <>
              <Section title="In this project" list={shown.filter((c) => c.added)} render={row} />
              <Section title="Recommended" list={shown.filter((c) => !c.added)} render={row} />
              <CustomMcpSection projectId={projectId} />
            </>
          )}
        </div>
      </div>
      <div className="cx-detail-wrap">
        {current && list && (
          <Detail key={current.id} projectId={projectId} c={current} all={list} onChange={load} />
        )}
      </div>
    </div>
  )
}
