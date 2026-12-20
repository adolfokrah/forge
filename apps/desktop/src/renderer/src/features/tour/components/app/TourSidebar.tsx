import { CaretUp as ChevronUp, Sidebar as PanelLeft } from '@phosphor-icons/react'
import { Icon } from '@renderer/components/ui/Icon'
import { RunningSpinner } from '@renderer/features/sidebar/components/RunningSpinner'
import { ROW_TIME, SEARCH_ROW, TOP_BUTTON } from '@renderer/features/sidebar/lib/classes'
import { DEMO_AGENT_TILE } from '../../lib/demo-agent'
import { cn } from '@renderer/lib/cn'
import { IS_MAC } from '@renderer/lib/osWords'
import { SIDE_ROW } from '../../lib/classes'

/**
 * The pretend window's sidebar, drawn with the app's rows: hide, Search, New chat,
 * Projects, the project's Connectors, its chats, and AI accounts at the bottom.
 */
export function TourSidebar({
  project,
  chat,
  working = false
}: {
  /** The open project's name, or null on Home. */
  project: string | null
  /** The open chat's title. */
  chat?: string
  /** Its reply is being written: the green dot. */
  working?: boolean
}): React.JSX.Element {
  return (
    <aside className="flex h-full w-[216px] shrink-0 flex-col bg-sidebar text-[14px] text-sidebar-foreground">
      <div className="flex flex-row gap-0.5 px-3 pt-2.5 pb-2.5 text-text-faint">
        <span className={cn(TOP_BUTTON, 'grid place-items-center')}>
          <PanelLeft />
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-0.5 px-2">
        <span className={cn(SIDE_ROW, SEARCH_ROW)}>
          <Icon name="search" /> Search
          <span className={ROW_TIME}>{IS_MAC ? '⌘K' : 'Ctrl K'}</span>
        </span>
        <span className={SIDE_ROW}>
          <Icon name="add" /> New chat
        </span>
        <span className={SIDE_ROW}>
          <Icon name="folder" /> Projects
        </span>
        {project && (
          <span className={SIDE_ROW}>
            <Icon name="plug" /> Connectors
          </span>
        )}
        <div className="flex h-auto items-center px-[9px] pt-4 pb-1.5 text-[12.5px] font-medium text-text-faint">
          <span className="truncate">{project ?? 'Chats'}</span>
        </div>
        {project && chat ? (
          <span className={SIDE_ROW} data-active="true">
            <span className="truncate">{chat}</span>
            {working ? <RunningSpinner title="Working" /> : <span className={ROW_TIME}>now</span>}
          </span>
        ) : (
          <p className="px-[9px] text-[13px] leading-[1.55] text-text-faint">
            Open a project to see its chats.
          </p>
        )}
      </div>
      <div className="p-2 pt-0">
        <span className="mt-1.5 flex items-center gap-2.5 rounded-b-[9px] border-t border-line px-[9px] py-2">
          <img
            src={DEMO_AGENT_TILE}
            alt=""
            className="size-[18px] shrink-0 rounded-[5px] border-2 border-ink-2"
          />
          <span className="min-w-0 flex-1">
            <b className="block text-[13.5px] font-medium text-paper">AI accounts</b>
          </span>
          <ChevronUp className="size-3 text-text-faint" />
        </span>
      </div>
    </aside>
  )
}
