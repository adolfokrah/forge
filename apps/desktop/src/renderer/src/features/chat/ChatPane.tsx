import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { ChatHistory } from './components/ChatHistory'
import { Composer } from './components/Composer'
import { MessageList } from './components/MessageList'
import { useChatPane } from './hooks/useChatPane'

// The chat is split so each part redraws only for what it shows: the message list for
// new words of a reply, the chat box for typing (typing used to redraw every message).
/** The project's chat: header with new chat and history, the messages, and the chat box. */
export function ChatPane({ projectId }: { projectId: string }): React.JSX.Element {
  const { newChat, working } = useChatPane(projectId)

  return (
    <aside className="chat">
      <div className="pane-head">
        <span className="section-label title">Chat</span>
        <IconButton title="New chat" disabled={working} onClick={() => void newChat(projectId)}>
          <Icon name="add" />
        </IconButton>
        <ChatHistory projectId={projectId} />
      </div>
      <MessageList projectId={projectId} />
      <Composer projectId={projectId} />
    </aside>
  )
}
