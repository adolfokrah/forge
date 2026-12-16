import type { AssistantMessage } from '@renderer/lib/chat-messages'
import { useReplyActions } from '../hooks/useReplyActions'
import { ReplyActionsView } from './ReplyActionsView'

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
  return <ReplyActionsView {...useReplyActions(projectId, msg, index)} />
}
