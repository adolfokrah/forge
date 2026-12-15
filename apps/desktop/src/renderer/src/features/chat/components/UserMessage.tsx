import type { SentAttachment } from '@renderer/lib/chat-messages'
import { Bubble, BubbleContent } from '@renderer/components/ui/bubble'
import { Message as MessageRow, MessageContent } from '@renderer/components/ui/message'
import { cn } from '@renderer/lib/cn'
import { SentAttachments } from './SentAttachments'
import { UserText } from './UserText'

/** A message the user sent (.me): a right-aligned bubble, with what they attached above it. */
export function UserMessage({
  text,
  attachments
}: {
  text: string
  attachments: SentAttachment[]
}): React.JSX.Element {
  const withAttachments = attachments.length > 0
  return (
    <MessageRow align="end" data-testid="chat-message" className="text-[14px]">
      <MessageContent className="items-end gap-[8px]">
        {withAttachments && <SentAttachments attachments={attachments} />}
        {/* No variant: the design's bubble is styled here, not by shadcn's fills. */}
        <Bubble variant={null} className={cn('max-w-[82%]', withAttachments && 'max-w-[85%]')}>
          <BubbleContent
            className={cn(
              'rounded-[16px] border border-line bg-ink-2 px-[14px] py-[8px] text-[14px] leading-[1.5] text-paper [overflow-wrap:anywhere]',
              withAttachments && 'rounded-[14px] border-0 bg-ink-3 px-[13px] py-[9px]'
            )}
          >
            <UserText text={text} />
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </MessageRow>
  )
}
