import { DropOverlay } from '@renderer/features/attachments/components/DropOverlay'
import { useFileDrop } from '@renderer/features/attachments/hooks/useFileDrop'
import { ChatHeader } from './components/ChatHeader'
import { Composer } from './components/Composer'
import { EmptyChat } from './components/EmptyChat'
import { MessageList } from './components/MessageList'
import { ImageViewer } from './components/viewer/ImageViewer'
import { useChatIsEmpty } from './hooks/useChatIsEmpty'
import { useChatPane } from './hooks/useChatPane'

// The chat is split so each part redraws only for what it shows: the message list for
// new words of a reply, the chat box for typing (typing used to redraw every message).
/**
 * The project's chat column (frame split-browser): its header, the messages, and the chat
 * box (in the middle while the chat is empty). Files dropped anywhere on it go to the chat
 * box (frame split-attach-drop).
 */
export function ChatPane({ projectId }: { projectId: string }): React.JSX.Element {
  useChatPane(projectId)
  const drop = useFileDrop(projectId)
  const empty = useChatIsEmpty(projectId)
  return (
    <aside
      {...drop.handlers}
      className="relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-ink text-[14px] text-paper"
    >
      <ChatHeader projectId={projectId} />
      {empty ? (
        <EmptyChat projectId={projectId} />
      ) : (
        <>
          <MessageList projectId={projectId} />
          <Composer projectId={projectId} />
        </>
      )}
      {drop.dragging && <DropOverlay kinds={drop.kinds} />}
      <ImageViewer />
    </aside>
  )
}
