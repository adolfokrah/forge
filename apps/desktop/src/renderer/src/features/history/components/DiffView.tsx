import { cn } from '@renderer/lib/cn'
import { DIFF_CAP, parseDiff, visibleRows } from '../lib/diff'
import { useDiffView } from '../hooks/useDiffView'
import { Button } from '@renderer/components/ui/button'

/**
 * One file's diff (frames split-history: .diff): a sign column, removed lines struck
 * through, added lines tinted; very long ones cut short.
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
    <div className="mt-[-2px] mb-2 overflow-hidden rounded-[8px] border border-line py-[6px] font-mono text-[11.5px] leading-[1.7]">
      {rows.map((r, i) =>
        r.kind === 'hunk' ? (
          i > 0 && (
            <div key={i} className="px-[10px] text-text-dim">
              ⋯
            </div>
          )
        ) : (
          <div
            key={i}
            className={cn(
              'truncate px-[10px] whitespace-pre text-text-faint',
              r.kind === 'add' && 'bg-brand/12 text-paper',
              r.kind === 'del' && 'bg-ink-3 text-text-muted line-through decoration-text-dim'
            )}
          >
            <span className="inline-block w-4 no-underline">
              {r.kind === 'add' ? '+' : r.kind === 'del' ? '−' : ' '}
            </span>
            {r.text || ' '}
          </div>
        )
      )}
      {!all && allRows.length > DIFF_CAP && (
        <Button
          variant="link"
          className="h-auto px-[10px] py-0 font-sans text-[11.5px] font-normal text-text-muted underline underline-offset-2 hover:text-paper"
          onClick={() => setAll(true)}
        >
          Show all {allRows.length} lines
        </Button>
      )}
    </div>
  )
}
