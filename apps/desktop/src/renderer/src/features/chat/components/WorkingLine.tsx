import { useElapsed } from '../hooks/useElapsed'
import { LOG_LINE } from '../lib/classes'
import { workingText } from '../lib/reply'

/** "Working · 6s" with a small ring while the AI works on a reply (.live). */
export function WorkingLine({
  startedAt,
  started,
  quiet,
  waiting
}: {
  startedAt: number | undefined
  /** The reply has begun (it has parts), so it's working rather than thinking. */
  started: boolean
  quiet: boolean
  /** Only work left running in the background remains (listed above the chat box). */
  waiting: boolean
}): React.JSX.Element {
  const seconds = useElapsed(startedAt, true)
  return (
    <div className={LOG_LINE} role="status">
      <i className="size-[12px] flex-none animate-spin rounded-full border-[1.5px] border-line border-t-paper motion-reduce:animate-none" />
      {workingText({ quiet, started, waiting, seconds })}
    </div>
  )
}
