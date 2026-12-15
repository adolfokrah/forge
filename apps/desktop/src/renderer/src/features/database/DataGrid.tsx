import type { DbRows } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@renderer/components/ui/table'
import { cn } from '@renderer/lib/cn'
import { useColumnWidths } from './hooks/useColumnWidths'
import { Cell } from './components/Cell'
import { isQuietColumn } from './lib/rows'
import { CELL, HEAD_CELL, ROW } from './lib/classes'

/** A table's rows on the Neon page: full width, columns resizable by dragging their edge. */
export function DataGrid({ table, data }: { table: string; data: DbRows }): React.JSX.Element {
  const { widthOf, startResize, reset } = useColumnWidths(table)

  const total = data.columns.reduce((n, c) => n + widthOf(c), 0)

  return (
    <Table className="table-fixed border-collapse" style={{ minWidth: total }}>
      <colgroup>
        {data.columns.map((c) => (
          <col key={c.name} style={{ width: widthOf(c) }} />
        ))}
        {/* Takes up the rest, so the table always spans the full width. */}
        <col />
      </colgroup>
      <TableHeader>
        <TableRow className={ROW}>
          {data.columns.map((c) => (
            <TableHead
              key={c.name}
              title={`${c.name} (${c.type})`}
              className={cn(HEAD_CELL, 'relative')}
            >
              <span className="truncate">{c.name}</span>
              {c.masked && <Icon name="lock" className="ml-1 size-[11px]" />}
              <span
                role="separator"
                aria-label={`Resize ${c.name}`}
                className="absolute top-0 right-0 bottom-0 w-[6px] cursor-col-resize hover:bg-line"
                onPointerDown={(e) => startResize(e, c)}
                onDoubleClick={() => reset(c)}
              />
            </TableHead>
          ))}
          <TableHead aria-hidden className={HEAD_CELL} />
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.rows.map((r, i) => (
          <TableRow key={i} className={ROW}>
            {data.columns.map((c) => (
              <TableCell
                key={c.name}
                title={c.masked ? undefined : (r[c.name] ?? '')}
                className={cn(CELL, isQuietColumn(c) && 'text-[12px] text-text-faint')}
              >
                <Cell value={r[c.name]} column={c} />
              </TableCell>
            ))}
            <TableCell className={CELL} />
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
