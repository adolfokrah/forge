import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport
} from '@renderer/components/ui/message-scroller'
import { useChatMessages } from '../hooks/useChatMessages'
import { MessageView } from './MessageView'
import { SetupCard } from './SetupCard'

// shadcn/ui's Message Scroller: follows the reply while you're at the bottom (scrolling
// up to read stays put), your message settles near the top as the reply streams in under
// it, and messages off screen aren't drawn.
/** The open chat's messages. */
export function MessageList({ projectId }: { projectId: string }): React.JSX.Element {
  const { chatId, messages } = useChatMessages(projectId)
  return (
    <MessageScrollerProvider key={chatId} autoScroll defaultScrollPosition="end">
      <MessageScroller className="chat-scroller">
        <MessageScrollerViewport className="chat-scroll">
          <MessageScrollerContent className="chat-list">
            <SetupCard projectId={projectId} />
            {messages.map((m, i) => (
              <MessageScrollerItem
                key={i}
                messageId={`${chatId}-${i}`}
                scrollAnchor={m.role === 'user'}
              >
                <MessageView msg={m} projectId={projectId} />
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton title="Jump to the latest" />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}
