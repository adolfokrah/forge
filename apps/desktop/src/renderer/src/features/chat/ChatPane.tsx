import { ChatHeader } from './components/ChatHeader'
import { Composer } from './components/Composer'
import { MessageList } from './components/MessageList'
import { useChatPane } from './hooks/useChatPane'

// The chat is split so each part redraws only for what it shows: the message list for
// new words of a reply, the chat box for typing (typing used to redraw every message).
/** The project's chat column (frame split-browser): its header, the messages, and the chat box. */
export function ChatPane({ projectId }: { projectId: string }): React.JSX.Element {
  useChatPane(projectId)
  return (
    <aside className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-ink text-[13px] text-paper">
      <ChatHeader projectId={projectId} />
      <MessageList projectId={projectId} />
      <Composer projectId={projectId} />
    </aside>
  )
}
