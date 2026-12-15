import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { Composer } from './components/Composer'
import { MessageList } from './components/MessageList'
import { useChatHeader } from './hooks/useChatHeader'
import { useChatPane } from './hooks/useChatPane'

// The chat is split so each part redraws only for what it shows: the message list for
// new words of a reply, the chat box for typing (typing used to redraw every message).
/** The project's chat: its title, the messages, and the chat box. New chats and past ones are in the sidebar. */
export function ChatPane({ projectId }: { projectId: string }): React.JSX.Element {
  useChatPane(projectId)
  const { title, hideChat } = useChatHeader(projectId)

  return (
    <aside className="chat">
      <div className="pane-head chat-head app-drag">
        <b className="title truncate font-medium">{title}</b>
        <IconButton title="Hide chat" onClick={hideChat}>
          <Icon name="layout-sidebar-left" />
        </IconButton>
      </div>
      <MessageList projectId={projectId} />
      <Composer projectId={projectId} />
    </aside>
  )
}
