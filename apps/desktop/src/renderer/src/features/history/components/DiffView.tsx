import { cn } from '@renderer/lib/cn'
import { DIFF_CAP, parseDiff, visibleRows } from '../lib/diff'
import { useDiffView } from '../hooks/useDiffView'

/** One file's diff as numbered lines, with very long ones cut short. */
export function DiffView({ text }: { text: string }): React.JSX.Element {
  const { all, setAll } = useDiffView()
  const allRows = parseDiff(text)
  // Very long changes (like the installed-packages list) show the start, with a way to see all.
  const rows = visibleRows(allRows, all)
  if (!rows.length) return <div className="hunk">No line changes (binary or renamed file).</div>
  return (
    <div className="diff">
      {rows.map((r, i) =>
        r.kind === 'hunk' ? (
          <div key={i} className="hunk">
            {r.text}
          </div>
        ) : (
          <div key={i} className={cn('ln', r.kind === 'add' && 'a', r.kind === 'del' && 'd')}>
            <span>{r.oldLine ?? ''}</span>
            <span>{r.newLine ?? ''}</span>
            <span>{r.kind === 'add' ? '+' : r.kind === 'del' ? '−' : ''}</span>
            <span>{r.text || ' '}</span>
          </div>
        )
      )}
      {!all && allRows.length > DIFF_CAP && (
        <button type="button" className="diff-more" onClick={() => setAll(true)}>
          Show all {allRows.length} lines
        </button>
      )}
    </div>
  )
}
