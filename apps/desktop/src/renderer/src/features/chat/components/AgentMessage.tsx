import { XCircle as CircleX } from '@phosphor-icons/react'
import type { AssistantMessage } from '@renderer/lib/chat-messages'
import { Message as MessageRow, MessageContent } from '@renderer/components/ui/message'
import { PartView } from './PartView'
import { ReplyActions } from './ReplyActions'
import { WorkingLine } from './WorkingLine'
import { WorkedLine } from './WorkedLine'
import { useTurnFold } from '../hooks/useTurnFold'
import { useReplyMedia } from '../hooks/useReplyMedia'

/** Forge's reply (.ai): its parts as they stream in, then a working line or Copy · Retry.
 * Once finished, its work folds under a "Worked for …" line (useTurnFold). */
export function AgentMessage({
  msg,
  index,
  projectId
}: {
  msg: AssistantMessage
  index: number
  projectId: string
}): React.JSX.Element {
  const working = msg.status === 'working'
  const { fold, open, toggle, showPart, shownParts } = useTurnFold(msg)
  const { linked, mentioned } = useReplyMedia(projectId, shownParts)
  return (
    <MessageRow data-testid="chat-message" className="text-[14px]">
      <MessageContent className="gap-[14px]">
        {fold && <WorkedLine label={fold.label} open={open} onToggle={toggle} />}
        {msg.parts.map((p, i) => {
          const show = showPart(i)
          return show === 'none' ? null : (
            <PartView
              key={i}
              part={p}
              working={working}
              last={i === msg.parts.length - 1}
              projectId={projectId}
              linked={linked}
              mentioned={mentioned}
              replyFailed={msg.status === 'failed'}
              editsOnly={show === 'edits'}
            />
          )
        })}
        {working && (
          <WorkingLine
            startedAt={msg.startedAt}
            started={msg.parts.length > 0}
            quiet={!!msg.quiet}
            waiting={!!msg.background?.length}
          />
        )}
        {msg.status === 'failed' && msg.error && (
          <div
            role="alert"
            className="flex items-start gap-[8px] rounded-[10px] border border-line bg-ink-2 px-[10px] py-[8px] text-[13.5px] text-text-muted"
          >
            <CircleX className="mt-px size-[14px] flex-none text-destructive" />
            <span>{msg.error}</span>
          </div>
        )}
        {!working && <ReplyActions projectId={projectId} msg={msg} index={index} />}
      </MessageContent>
    </MessageRow>
  )
}
