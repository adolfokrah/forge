import { Table, TableBody, TableHead, TableHeader, TableRow } from '@renderer/components/ui/table'
import { cn } from '@renderer/lib/cn'
import { HEAD_CELL, HEAD_ROW, TABLE_BOX } from '../../lib/classes'

/**
 * A table in a bordered box (`.tbl`), with an optional header row. `widths` sets each
 * column's share, like the design's grid columns.
 */
export function SettingsTable({
  head,
  widths,
  className,
  children
}: {
  head?: React.ReactNode[]
  widths: string[]
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className={cn(TABLE_BOX, className)}>
      <Table className="table-fixed">
        <colgroup>
          {widths.map((w, i) => (
            <col key={i} style={{ width: w }} />
          ))}
        </colgroup>
        {head && (
          <TableHeader className="[&_tr]:border-0">
            <TableRow className={HEAD_ROW}>
              {head.map((h, i) => (
                <TableHead key={i} className={HEAD_CELL}>
                  {h}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
        )}
        <TableBody className={cn(!head && '[&>tr:first-child]:border-t-0')}>{children}</TableBody>
      </Table>
    </div>
  )
}
