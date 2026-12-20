import { CircleNotch, Folder, MagnifyingGlass, Plug, Plus, Sidebar } from '@phosphor-icons/react'
import { MOCK_CHATS } from '../../content/app-mock'
import type { MockView } from '../../content/app-mock-pages'
import { AiAccounts } from './AiAccounts'
import { ROW, ROW_ON, TOP_BUTTON } from './classes'

/** The window's sidebar, like the app's: New chat, Projects, Connectors, Strada's chats, AI accounts. */
export function MockSidebar({
  view,
  setView,
  current,
  tiles,
  models,
  onOpen
}: {
  view: MockView
  setView: (view: MockView) => void
  current: number
  /** Each chat's AI tile: the AI of its latest reply, like the app. */
  tiles: string[]
  /** Each chat's model name, shown under its title. */
  models: string[]
  onOpen: (i: number) => void
}): React.JSX.Element {
  const page = (id: MockView) => ({
    type: 'button' as const,
    className: `${ROW} ${view === id ? ROW_ON : ''}`,
    'aria-current': view === id,
    onClick: () => setView(id)
  })
  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col bg-(--am-window)">
      <div className="flex items-center gap-0.5 px-3 py-2.5">
        {/* The Mac window buttons: close, minimise, full screen. */}
        <span className="mr-3 ml-1 flex gap-2" aria-hidden="true">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </span>
        <b className="mr-auto text-[14px] font-medium text-(--am-paper)">ForgeAi</b>
        <span className={TOP_BUTTON}><Sidebar /></span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 [scrollbar-width:none]">
        <span className={`${ROW} mb-1 bg-(--am-ink-3) hover:bg-(--am-ink-3)`}>
          <MagnifyingGlass /> Search
          <span className="ml-auto shrink-0 text-[13px] text-(--am-muted)">⌘K</span>
        </span>
        <span className={ROW}><Plus /> New chat</span>
        <button {...page('projects')}><Folder /> Projects</button>
        <button {...page('connectors')}><Plug /> Connectors</button>
        <button {...page('neon')}>
          <img src="/app-mock/connectors/neon.svg" alt="" className="size-4 shrink-0 rounded" /> Neon
        </button>
        <div className="flex items-center gap-1.5 px-[9px] pt-4 pb-1.5 text-[12.5px] font-medium text-(--am-faint)">
          <img src="/app-mock/strada-favicon.svg" alt="" className="size-3.5 shrink-0 rounded-[3px]" />
          Strada
        </div>
        {MOCK_CHATS.map((chat, i) => {
          const on = view === 'project' && i === current
          return (
          <button
            key={chat.title}
            type="button"
            className={`${ROW} ${on ? ROW_ON : ''}`}
            aria-current={on}
            onClick={() => onOpen(i)}
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate">{chat.title}</span>
              <span className={`flex items-center gap-1.5 text-[12px] leading-[1.3] ${on ? 'text-(--am-muted)' : 'text-(--am-faint)'}`}>
                <img src={tiles[i]} alt="" className="size-[13px] shrink-0 rounded-[4px]" />
                <span className="min-w-0 flex-1 truncate">{models[i]}</span>
                {chat.age ? (
                  <span className="shrink-0">{chat.age}</span>
                ) : (
                  <CircleNotch className="size-[12px] shrink-0" aria-label="Working" />
                )}
              </span>
            </span>
          </button>
          )
        })}
      </div>
      <AiAccounts />
    </aside>
  )
}
