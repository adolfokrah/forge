import type { SentAttachment } from '@renderer/lib/chat-messages'
import { Icon } from '@renderer/components/ui/Icon'
import { Bubble, BubbleContent } from '@renderer/components/ui/bubble'
import {
  Message as MessageRow,
  MessageContent,
  MessageHeader
} from '@renderer/components/ui/message'
import { SentAttachments } from './SentAttachments'
import { UserText } from './UserText'

/** A message the user sent, with what they attached. */
export function UserMessage({
  text,
  attachments
}: {
  text: string
  attachments: SentAttachment[]
}): React.JSX.Element {
  return (
    <MessageRow className="msg">
      <MessageHeader className="msg-head">
        <span className="avatar user">
          <Icon name="account" size={12} />
        </span>
        You
      </MessageHeader>
      <MessageContent className="msg-body">
        <Bubble variant="muted" className="max-w-full">
          <BubbleContent className="user-bubble">
            {attachments.length > 0 && <SentAttachments attachments={attachments} />}
            <UserText text={text} />
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </MessageRow>
  )
}
