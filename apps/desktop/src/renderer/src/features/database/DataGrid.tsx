import type { DbRows } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { useColumnWidths } from './hooks/useColumnWidths'
import { Cell } from './components/Cell'

/** The table on the right of the Database tab: full width, columns resizable by dragging. */
export function DataGrid({ table, data }: { table: string; data: DbRows }): React.JSX.Element {
  const { widthOf, startResize, reset } = useColumnWidths(table)

  const total = data.columns.reduce((n, c) => n + widthOf(c), 0)

  return (
    <table className="db-grid" style={{ minWidth: total }}>
      <colgroup>
        {data.columns.map((c) => (
          <col key={c.name} style={{ width: widthOf(c) }} />
        ))}
        {/* Takes up the rest, so the table always spans the full width. */}
        <col />
      </colgroup>
      <thead>
        <tr>
          {data.columns.map((c) => (
            <th key={c.name} title={`${c.name} (${c.type})`}>
              <span className="db-col-name">{c.name}</span>
              <span className="db-col-type">
                {c.type.replace('timestamp with time zone', 'timestamp')}
              </span>
              {c.masked && <Icon name="lock" size={11} />}
              <span
                className="db-resize"
                role="separator"
                aria-label={`Resize ${c.name}`}
                onPointerDown={(e) => startResize(e, c)}
                onDoubleClick={() => reset(c)}
              />
            </th>
          ))}
          <th className="db-fill" aria-hidden />
        </tr>
      </thead>
      <tbody>
        {data.rows.map((r, i) => (
          <tr key={i}>
            {data.columns.map((c) => (
              <td key={c.name} title={c.masked ? undefined : (r[c.name] ?? '')}>
                <Cell value={r[c.name]} column={c} />
              </td>
            ))}
            <td className="db-fill" />
          </tr>
        ))}
      </tbody>
    </table>
  )
}
