import { Message, MessageContent } from '@renderer/components/ui/message'
import { Markdown } from '@renderer/features/chat/components/Markdown'
import { ReplyActionsView } from '@renderer/features/chat/components/ReplyActionsView'
import { cn } from '@renderer/lib/cn'
import { NOOP } from '../../lib/noop'
import { DemoWorking } from './DemoWorking'

/**
 * A reply from Forge, drawn like the app's: its parts (to-dos, steps), what it says, a card,
 * then "Working · 6s" while it works or Copy · Retry once done. Hidden until `shown`.
 */
export function ForgeMessage({
  shown,
  working,
  since = 0,
  reply,
  anchor,
  after,
  children
}: {
  shown: boolean
  working: boolean
  /** Seconds since the reply started, for "Working · 6s". */
  since?: number
  /** The reply's text, or null while it works. */
  reply: string | null
  /** A `data-tour` name for this message, for the camera. */
  anchor?: string
  /** Shown under the reply, like a card. */
  after?: React.ReactNode
  children?: React.ReactNode
}): React.JSX.Element {
  return (
    <Message
      className={cn('tour-in text-[14px]', shown && 'on', !shown && 'tour-gone')}
      data-tour={anchor}
    >
      <MessageContent className="gap-[14px]">
        {children}
        {reply && <Markdown text={reply} />}
        {after}
        {working ? (
          <DemoWorking seconds={since} />
        ) : (
          <ReplyActionsView copy={NOOP} copied={false} retry={NOOP} canRetry ago="now" />
        )}
      </MessageContent>
    </Message>
  )
}
