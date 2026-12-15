import type { SiteLogLine } from '@shared/models'
import { Badge } from '@renderer/components/ui/badge'
import { cn } from '@renderer/lib/cn'
import { splitTime } from '../lib/log-line'

/** One live-site log line (frames split-logs: .ll): a faint time, ERR on errors, then the line. */
export function LogLine({ line }: { line: SiteLogLine }): React.JSX.Element {
  const { time, rest } = splitTime(line.text)
  const error = line.level === 'error'
  return (
    <div
      className={cn(
        'truncate whitespace-pre',
        error && 'font-semibold text-paper',
        line.level === 'dim' && 'text-text-faint'
      )}
    >
      {time && (
        <span className="mr-3 text-text-faint">
          {time}
          {error && (
            <Badge className="ml-2 h-auto rounded-[4px] px-[5px] py-0 align-[1px] font-mono text-[10px] font-normal">
              ERR
            </Badge>
          )}
        </span>
      )}
      {rest}
    </div>
  )
}
