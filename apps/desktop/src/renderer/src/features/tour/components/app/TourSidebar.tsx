import { CaretUp as ChevronUp, Sidebar as PanelLeft } from '@phosphor-icons/react'
import { Icon } from '@renderer/components/ui/Icon'
import { RunningDot } from '@renderer/features/sidebar/components/RunningDot'
import { ROW_TIME, TOP_BUTTON } from '@renderer/features/sidebar/lib/classes'
import { AGENT_TILE } from '@renderer/features/setup/lib/tiles'
import { cn } from '@renderer/lib/cn'
import { SIDE_ROW } from '../../lib/classes'

/**
 * The pretend window's sidebar, drawn with the app's rows: hide and search, New chat,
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
        <span className={cn(TOP_BUTTON, 'grid place-items-center')}>
          <Icon name="search" className="size-[15px]" />
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-0.5 px-2">
        <span className={cn(SIDE_ROW, 'mb-1.5 border border-line-soft bg-ink-3 text-paper')}>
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
            {working ? <RunningDot title="Working" /> : <span className={ROW_TIME}>now</span>}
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
            src={AGENT_TILE.claude}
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
