import { Icon } from '@renderer/components/ui/Icon'
import { useStickToBottom } from '../../hooks/useStickToBottom'
import { Composer } from './Composer'

/** The project's chat: its messages and the chat box. */
export function ChatPane({
  draft,
  focused,
  attachment,
  children
}: {
  /** What's in the chat box. */
  draft: string
  focused: boolean
  /** A part of the page picked with the Select tool, waiting in the chat box. */
  attachment?: string | null
  children: React.ReactNode
}): React.JSX.Element {
  const { scrollRef } = useStickToBottom()
  return (
    <aside className="chat">
      <div className="pane-head">
        <span className="section-label title">Chat</span>
        <span className="icon-btn">
          <Icon name="add" />
        </span>
        <span className="icon-btn">
          <Icon name="history" />
        </span>
      </div>
      <div className="chat-scroll tour-chat-scroll" ref={scrollRef}>
        <div className="chat-list" data-tour="chat-list">
          {children}
        </div>
      </div>
      <Composer text={draft} focused={focused} attachment={attachment ?? null} />
    </aside>
  )
}
