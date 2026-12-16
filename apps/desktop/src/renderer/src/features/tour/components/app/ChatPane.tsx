import type { Draft } from '@renderer/features/attachments/types'
import { ChatHeaderView } from '@renderer/features/chat/components/ChatHeaderView'
import { cn } from '@renderer/lib/cn'
import { useStickToBottom } from '../../hooks/useStickToBottom'
import { NOOP } from '../../lib/noop'
import { Composer } from './Composer'

/**
 * The project's chat column, drawn with the app's own header and the message list's and chat
 * box's sizes; centred like the app's when the chat has the whole width.
 */
export function ChatPane({
  title,
  draft,
  focused,
  attachment = null,
  wide = false,
  children
}: {
  /** The chat's title (its first message). */
  title: string
  /** What's in the chat box. */
  draft: string
  focused: boolean
  /** Something picked, waiting in the chat box. */
  attachment?: Draft | null
  /** The pane is closed: the chat has the whole width. */
  wide?: boolean
  children: React.ReactNode
}): React.JSX.Element {
  const { scrollRef } = useStickToBottom()
  return (
    <aside className="relative flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-ink text-[14px] text-paper">
      <ChatHeaderView
        title={title}
        wide={wide}
        toggleWide={NOOP}
        hideChat={NOOP}
        newChat={NOOP}
        deleteChat={NOOP}
        canDelete
      />
      <div className="min-h-0 flex-1 overflow-hidden" ref={scrollRef}>
        <div
          className={cn(
            'flex min-h-full flex-col justify-end gap-[14px] py-[18px] pr-[22px] pl-[22px]',
            wide && 'mx-auto w-full max-w-[820px]'
          )}
          data-tour="chat-list"
        >
          {children}
        </div>
      </div>
      <Composer text={draft} focused={focused} attachment={attachment} wide={wide} />
    </aside>
  )
}
