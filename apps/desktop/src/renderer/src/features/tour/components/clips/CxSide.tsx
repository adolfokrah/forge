import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Row } from '@renderer/features/connectors/components/Row'
import { Section } from '@renderer/features/connectors/components/Section'
import { NOOP } from '../../lib/demo-connectors'
import { TypedText } from '../app/TypedText'

/** The Connectors list, drawn with the tab's own rows: sections, or results while searching. */
export function CxSide({
  search,
  list,
  selectedId
}: {
  search: string
  list: ConnectorInfo[]
  selectedId: string
}): React.JSX.Element {
  const row = (c: ConnectorInfo): React.JSX.Element => (
    <div key={c.id} data-tour={`row-${c.id}`}>
      <Row c={c} selected={c.id === selectedId} onOpen={NOOP} onAdd={NOOP} />
    </div>
  )
  return (
    <div className="cx-side">
      <div className="cx-side-search">
        <div className="cx-search">
          <Icon name="search" />
          <TypedText
            className="tour-search"
            text={search}
            focused={search.length > 0}
            placeholder="Search connectors"
          />
        </div>
      </div>
      <div className="cx-side-scroll">
        {search ? (
          list.map(row)
        ) : (
          <>
            <Section title="In this project" list={list.filter((c) => c.added)} render={row} />
            <Section title="Recommended" list={list.filter((c) => !c.added)} render={row} />
          </>
        )}
      </div>
    </div>
  )
}
