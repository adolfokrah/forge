import type { AssistantMessage } from '@renderer/lib/chat-messages'
import { Icon } from '@renderer/components/ui/Icon'
import {
  Message as MessageRow,
  MessageContent,
  MessageHeader
} from '@renderer/components/ui/message'
import { PartView } from './PartView'
import { useLinkedMedia } from '../hooks/useLinkedMedia'

/** Forge's reply: its parts as they stream in, then a working line or the error. */
export function AgentMessage({
  msg,
  projectId
}: {
  msg: AssistantMessage
  projectId: string
}): React.JSX.Element {
  const working = msg.status === 'working'
  const linked = useLinkedMedia(projectId, msg.parts)
  return (
    <MessageRow className="msg">
      <MessageHeader className="msg-head">
        <span className="avatar agent">
          <Icon name="sparkle" size={12} />
        </span>
        Forge
      </MessageHeader>
      <MessageContent className="msg-body">
        {msg.parts.map((p, i) => (
          <PartView
            key={i}
            part={p}
            working={working}
            last={i === msg.parts.length - 1}
            projectId={projectId}
            linked={linked}
          />
        ))}
        {working && (
          <div className="thinking">
            <Icon name="loading" spin />
            <span className="shimmer">
              {msg.quiet
                ? 'No word from the AI for 2 minutes. It may still be working; you can stop it.'
                : msg.parts.length
                  ? 'Working…'
                  : 'Thinking…'}
            </span>
          </div>
        )}
        {msg.status === 'failed' && msg.error && (
          <div className="msg-error">
            <Icon name="error" size={14} />
            <span>{msg.error}</span>
          </div>
        )}
      </MessageContent>
    </MessageRow>
  )
}
