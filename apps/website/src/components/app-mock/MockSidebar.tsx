import { CaretUp, Folder, MagnifyingGlass, Plug, Plus, Sidebar } from '@phosphor-icons/react'
import { MOCK_CHATS } from '../../content/app-mock'
import { ROW, ROW_ON, TOP_BUTTON } from './classes'

/** The window's sidebar, like the app's: New chat, Projects, Connectors, Strada's chats, AI accounts. */
export function MockSidebar({ current, onOpen }: { current: number; onOpen: (i: number) => void }): React.JSX.Element {
  return (
    <aside className="flex h-full w-[216px] shrink-0 flex-col bg-(--am-ink)">
      <div className="flex gap-0.5 px-3 py-2.5">
        <span className={TOP_BUTTON}><Sidebar /></span>
        <span className={TOP_BUTTON}><MagnifyingGlass /></span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-0.5 px-2">
        <span className={ROW}><Plus /> New chat</span>
        <span className={ROW}><Folder /> Projects</span>
        <span className={ROW}><Plug /> Connectors</span>
        <div className="px-[9px] pt-4 pb-1.5 text-[12.5px] font-medium text-(--am-faint)">Strada</div>
        {MOCK_CHATS.map((chat, i) => (
          <button
            key={chat.title}
            type="button"
            className={`${ROW} ${i === current ? ROW_ON : ''}`}
            aria-current={i === current}
            onClick={() => onOpen(i)}
          >
            <span className="min-w-0 flex-1 truncate">{chat.title}</span>
            {chat.age ? (
              <span className="ml-auto shrink-0 text-[13px] text-(--am-faint)">{chat.age}</span>
            ) : (
              <span className="size-[7px] shrink-0 rounded-full bg-(--am-brand)" title="Working" />
            )}
          </button>
        ))}
      </div>
      <div className="p-2 pt-0">
        <span className="mt-1.5 flex items-center gap-2.5 border-t border-(--am-line) px-[9px] py-2">
          <img src="/ai/claude-code-tile.svg" alt="" className="size-[18px] shrink-0 rounded-[5px]" />
          <b className="min-w-0 flex-1 text-[13.5px] font-medium">AI accounts</b>
          <CaretUp className="size-3 text-(--am-faint)" />
        </span>
      </div>
    </aside>
  )
}
