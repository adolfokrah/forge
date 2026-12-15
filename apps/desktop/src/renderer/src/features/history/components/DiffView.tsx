import { Button } from '@renderer/components/ui/button'
import { Table, TableBody } from '@renderer/components/ui/table'
import { DIFF_CAP, parseDiff, visibleRows } from '../lib/diff'
import { useDiffView } from '../hooks/useDiffView'
import { DiffLine } from './DiffLine'

/**
 * One file's changes the standard way (as GitHub and VS Code show a unified diff): old and
 * new line numbers, removed lines red with −, added lines green with +, a band for each
 * hunk; very long ones cut short.
 */
export function DiffView({ text }: { text: string }): React.JSX.Element {
  const { all, setAll } = useDiffView()
  const allRows = parseDiff(text)
  // Very long changes (like the installed-packages list) show the start, with a way to see all.
  const rows = visibleRows(allRows, all)
  if (!rows.length)
    return (
      <div className="mb-2 rounded-[8px] border border-line px-[10px] py-[6px] text-[11.5px] text-text-faint">
        No line changes (binary or renamed file).
      </div>
    )
  return (
    <div className="mt-[-2px] mb-2 overflow-hidden rounded-[8px] border border-line bg-field">
      <Table className="font-mono text-[12px] leading-[20px]">
        <TableBody>
          {rows.map((r, i) => (
            <DiffLine key={i} row={r} />
          ))}
        </TableBody>
      </Table>
      {!all && allRows.length > DIFF_CAP && (
        <Button
          variant="link"
          className="h-auto w-full justify-start border-t border-line px-[10px] py-[6px] font-sans text-[12px] font-normal text-brand"
          onClick={() => setAll(true)}
        >
          Show all {allRows.length} lines
        </Button>
      )}
    </div>
  )
}
