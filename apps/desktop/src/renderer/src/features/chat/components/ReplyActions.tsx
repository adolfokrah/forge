import type { AssistantMessage } from '@renderer/lib/chat-messages'
import { Button } from '@renderer/components/ui/button'
import { useReplyActions } from '../hooks/useReplyActions'

const ACTION =
  'h-auto px-0 py-0 text-[12px] font-normal text-text-faint hover:bg-transparent hover:text-paper'

/** Copy · Retry · when, under a finished reply (.acts). */
export function ReplyActions({
  projectId,
  msg,
  index
}: {
  projectId: string
  msg: AssistantMessage
  index: number
}): React.JSX.Element {
  const { copy, copied, retry, canRetry, ago } = useReplyActions(projectId, msg, index)
  return (
    <div className="flex items-center gap-[12px] text-[12px] text-text-faint">
      <Button variant="ghost" size="xs" className={ACTION} title="Copy the reply" onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </Button>
      <Button
        variant="ghost"
        size="xs"
        className={ACTION}
        title="Ask the same thing again"
        disabled={!canRetry}
        onClick={retry}
      >
        Retry
      </Button>
      {ago && <span>{ago}</span>}
    </div>
  )
}
