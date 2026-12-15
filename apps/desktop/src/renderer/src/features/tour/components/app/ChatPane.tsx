import { DotsThree as Ellipsis, SidebarSimple as PanelRight } from '@phosphor-icons/react'
import { useStickToBottom } from '../../hooks/useStickToBottom'
import { Composer } from './Composer'

/** The project's chat column: its title, messages and the chat box. */
export function ChatPane({
  draft,
  focused,
  attachment,
  children
}: {
  /** What's in the chat box. */
  draft: string
  focused: boolean
  /** A part of the page picked with Annotate, waiting in the chat box. */
  attachment?: string | null
  children: React.ReactNode
}): React.JSX.Element {
  const { scrollRef } = useStickToBottom()
  return (
    <aside className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-ink">
      <header className="flex h-[42px] shrink-0 items-center gap-2.5 px-[14px]">
        <b className="flex-1 truncate font-medium">Bakery website</b>
        <span className="flex gap-2.5 text-text-faint">
          <Ellipsis className="size-[15px]" />
          <PanelRight className="size-[15px]" />
        </span>
      </header>
      <div className="min-h-0 flex-1 overflow-hidden px-[22px] py-[18px]" ref={scrollRef}>
        <div className="flex flex-col gap-[14px]" data-tour="chat-list">
          {children}
        </div>
      </div>
      <Composer text={draft} focused={focused} attachment={attachment ?? null} />
    </aside>
  )
}
