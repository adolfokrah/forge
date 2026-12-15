import { TableCell, TableRow } from '@renderer/components/ui/table'
import { cn } from '@renderer/lib/cn'
import type { DiffRow } from '../lib/diff'

const NUM = 'w-[1%] min-w-10 px-2 py-0 text-right align-top text-text-faint select-none'

/** One line of a unified diff: the hunk band, or old number, new number, sign and code. */
export function DiffLine({ row }: { row: DiffRow }): React.JSX.Element {
  if (row.kind === 'hunk')
    return (
      <TableRow className="border-0 bg-diff-hunk hover:bg-diff-hunk">
        <TableCell colSpan={4} className="px-[10px] py-0.5 whitespace-pre text-text-muted">
          {row.text}
        </TableCell>
      </TableRow>
    )
  const add = row.kind === 'add'
  const del = row.kind === 'del'
  return (
    <TableRow
      className={cn(
        'border-0 hover:bg-transparent',
        add && 'bg-diff-add hover:bg-diff-add',
        del && 'bg-diff-del hover:bg-diff-del'
      )}
    >
      <TableCell className={cn(NUM, add && 'bg-diff-add-num', del && 'bg-diff-del-num')}>
        {row.oldLine ?? ''}
      </TableCell>
      <TableCell className={cn(NUM, add && 'bg-diff-add-num', del && 'bg-diff-del-num')}>
        {row.newLine ?? ''}
      </TableCell>
      <TableCell
        className={cn(
          'w-4 px-1 py-0 text-center select-none',
          add && 'text-diff-add-sign',
          del && 'text-diff-del-sign'
        )}
      >
        {add ? '+' : del ? '−' : ''}
      </TableCell>
      <TableCell className="py-0 pr-3 pl-1 whitespace-pre text-paper">{row.text || ' '}</TableCell>
    </TableRow>
  )
}
