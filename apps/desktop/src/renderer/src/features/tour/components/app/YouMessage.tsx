import { UserMessage } from '@renderer/features/chat/components/UserMessage'
import type { SentAttachment } from '@renderer/lib/chat-messages'
import { cn } from '@renderer/lib/cn'

/** A message the person sent, using the chat's own message row. Hidden until `shown`. */
export function YouMessage({
  text,
  shown,
  attachments = []
}: {
  text: string
  shown: boolean
  attachments?: SentAttachment[]
}): React.JSX.Element {
  return (
    <div className={cn('tour-in', shown && 'on', !shown && 'tour-gone')}>
      <UserMessage text={text} attachments={attachments} />
    </div>
  )
}
