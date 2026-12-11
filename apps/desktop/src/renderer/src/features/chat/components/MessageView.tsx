import { memo } from 'react'
import type { Message } from '@renderer/lib/chat-messages'
import { AgentMessage } from './AgentMessage'
import { UserMessage } from './UserMessage'

/** One chat message; redrawn only when that message changes. */
export const MessageView = memo(function MessageView({
  msg,
  projectId
}: {
  msg: Message
  projectId: string
}): React.JSX.Element {
  if (msg.role === 'user') return <UserMessage text={msg.text} attachments={msg.attachments} />
  return <AgentMessage msg={msg} projectId={projectId} />
})
