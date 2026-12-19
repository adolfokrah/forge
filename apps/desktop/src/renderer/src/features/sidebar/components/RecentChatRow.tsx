import { AgentTile } from '@renderer/components/AgentTile'
import { Icon } from '@renderer/components/ui/Icon'
import {
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem
} from '@renderer/components/ui/sidebar'
import { cn } from '@renderer/lib/cn'
import { ROW, ROW_TIME } from '../lib/classes'
import type { RecentChat } from '../lib/recent-chats'
import { shortAgo } from '../lib/short-ago'
import { RunningDot } from './RunningDot'

/** One chat in the sidebar: its AI's tile, its title, when, and delete on hover. */
export function RecentChatRow({
  r,
  agent,
  active,
  working,
  onOpen,
  onDelete
}: {
  r: RecentChat
  /** The AI of its latest reply; a blank space keeps titles lined up before one. */
  agent: string | null
  active: boolean
  working: boolean
  onOpen: () => void
  onDelete: () => void
}): React.JSX.Element {
  return (
    <SidebarMenuItem className="group/chat">
      <SidebarMenuButton isActive={active} title={r.chat.title} className={ROW} onClick={onOpen}>
        {agent ? (
          <AgentTile id={agent} alt="" className="size-[15px] shrink-0 rounded-[4px]" />
        ) : (
          <span className="size-[15px] shrink-0" aria-hidden />
        )}
        <span className="truncate">{r.chat.title}</span>
        {working ? (
          <RunningDot title="Working" />
        ) : (
          <span className={cn(ROW_TIME, 'group-hover/chat:invisible')}>
            {shortAgo(r.chat.updatedAt)}
          </span>
        )}
      </SidebarMenuButton>
      {!working && (
        <SidebarMenuAction
          showOnHover
          title="Delete chat"
          aria-label="Delete chat"
          className="text-text-faint hover:text-paper"
          onClick={onDelete}
        >
          <Icon name="trash" className="size-[13px]" />
        </SidebarMenuAction>
      )}
    </SidebarMenuItem>
  )
}
