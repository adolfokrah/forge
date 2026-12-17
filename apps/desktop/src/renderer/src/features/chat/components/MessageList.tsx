import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport
} from '@renderer/components/ui/message-scroller'
import { useChatMessages } from '../hooks/useChatMessages'
import { LimitNotice } from '../LimitNotice'
import { MessageView } from './MessageView'
import { ModelSwitchLine } from './ModelSwitchLine'
import { PreviewStoppedCard } from './PreviewStoppedCard'
import { SetupCard } from './SetupCard'

// shadcn/ui's Message Scroller: follows the reply while you're at the bottom (scrolling
// up to read stays put), your message settles near the top as the reply streams in under
// it, and messages off screen aren't drawn.
/** The open chat's messages (the design's .log), with the notices that belong at its end. */
export function MessageList({ projectId }: { projectId: string }): React.JSX.Element {
  const { chatId, messages, model, switchedTo } = useChatMessages(projectId)
  return (
    <MessageScrollerProvider key={chatId} autoScroll defaultScrollPosition="end">
      <MessageScroller className="min-h-0 flex-1">
        {/* The 10px scrollbar always keeps its room, so the log never shifts: 12px + 10px = the design's 22px. */}
        <MessageScrollerViewport className="[scrollbar-gutter:stable]!">
          <MessageScrollerContent
            className="justify-end gap-[14px] py-[18px] pr-[12px] pl-[22px] group-data-[wide]/chat:mx-auto group-data-[wide]/chat:w-full group-data-[wide]/chat:max-w-[820px]"
            data-testid="chat-log"
          >
            <SetupCard projectId={projectId} />
            {messages.map((m, i) => (
              <MessageScrollerItem
                key={i}
                messageId={`${chatId}-${i}`}
                scrollAnchor={m.role === 'user'}
              >
                {switchedTo(i) && <ModelSwitchLine label={switchedTo(i)!} />}
                <MessageView msg={m} index={i} projectId={projectId} />
              </MessageScrollerItem>
            ))}
            <PreviewStoppedCard projectId={projectId} hasMessages={messages.length > 0} />
            <LimitNotice model={model} />
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton
          title="Jump to the latest"
          className="z-[5] border-line bg-ink-2 text-paper hover:bg-ink-3"
        />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}
