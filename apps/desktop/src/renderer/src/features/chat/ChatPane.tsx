import { DropOverlay } from '@renderer/features/attachments/components/DropOverlay'
import { useFileDrop } from '@renderer/features/attachments/hooks/useFileDrop'
import { BackgroundToast } from './components/BackgroundToast'
import { ChatHeader } from './components/ChatHeader'
import { Composer } from './components/Composer'
import { MessageList } from './components/MessageList'
import { StarPrompt } from './components/StarPrompt'
import { ImageViewer } from './components/viewer/ImageViewer'
import { VideoViewer } from './components/viewer/VideoViewer'
import { useChatPane } from './hooks/useChatPane'

// The chat is split so each part redraws only for what it shows: the message list for
// new words of a reply, the chat box for typing (typing used to redraw every message).
/**
 * The project's chat column (frame split-browser): its header, the messages, and the chat
 * box at the bottom. Files dropped anywhere on it go to the chat box (frame split-attach-drop).
 */
export function ChatPane({ projectId }: { projectId: string }): React.JSX.Element {
  const { wide } = useChatPane(projectId)
  const drop = useFileDrop(projectId)
  return (
    <aside
      {...drop.handlers}
      data-wide={wide || undefined}
      className="group/chat relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-ink-2 text-[14px] text-paper"
    >
      <ChatHeader projectId={projectId} />
      <BackgroundToast projectId={projectId} />
      <StarPrompt projectId={projectId} />
      <MessageList projectId={projectId} />
      <Composer projectId={projectId} />
      {drop.dragging && <DropOverlay kinds={drop.kinds} />}
      <ImageViewer />
      <VideoViewer />
    </aside>
  )
}
