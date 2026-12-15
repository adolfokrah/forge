import type { SiteLogLine, TailState } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { keptLabel } from '../lib/log-line'
import { useLogFix } from '../hooks/useLogFix'
import { LogLine } from './LogLine'
import { TailNote } from './TailNote'

/** The live site's log: the kept entries of the chosen range, then the live stream. */
export function SiteLog({
  projectId,
  history,
  rangeLabel,
  live,
  status
}: {
  projectId: string
  history: {
    lines: SiteLogLine[]
    loading: boolean
    error: string | null
    more: boolean
    loadOlder: () => void
  }
  rangeLabel: string
  live: SiteLogLine[]
  status: TailState
}): React.JSX.Element {
  const { canFix, fix } = useLogFix(projectId, [...history.lines, ...live])
  return (
    <>
      {history.more && !history.loading && (
        <div>
          <Button
            variant="link"
            className="h-auto p-0 font-sans text-[11.5px] font-normal text-text-muted underline hover:text-paper"
            onClick={history.loadOlder}
          >
            Load older
          </Button>
        </div>
      )}
      {history.loading && (
        <div className="flex items-center gap-2 text-text-faint">
          <Spinner className="size-3" /> Loading the kept log…
        </div>
      )}
      {history.error && <LogLine line={{ text: history.error, level: 'error' }} />}
      {history.lines.length > 0 && <LogLine line={{ text: keptLabel(rangeLabel), level: 'dim' }} />}
      {history.lines.map((l, i) => (
        <LogLine key={i} line={l} />
      ))}
      {!history.loading && !history.error && !history.lines.length && (
        <div className="text-text-faint">Nothing kept for this range.</div>
      )}
      {live.length ? (
        <>
          <LogLine line={{ text: '— live from here —', level: 'dim' }} />
          {live.map((l, i) => (
            <LogLine key={i} line={l} />
          ))}
        </>
      ) : (
        <TailNote status={status} />
      )}
      {canFix && (
        <div className="mt-1">
          <Button
            variant="outline"
            size="xs"
            className="h-auto rounded-[6px] bg-ink-3 px-[10px] py-[3px] font-sans text-[11.5px] font-medium"
            onClick={fix}
          >
            Fix with Forge
          </Button>
        </div>
      )}
    </>
  )
}
